import React, { useState, useEffect, useCallback } from 'react';
import { IconFileText, IconEdit, IconLoader2, IconX, IconAlertTriangle } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getTermsAndConditions, updateTermsAndConditions } from '../Features/Auth/services/auth.service';
import { RichTextEditor } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Badge } from '@mantine/core';

const Legal = () => {
  const { token } = useGlobalContext();
  const [termsData, setTermsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editModal, setEditModal] = useState({ isOpen: false });
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });

  // RichTextEditor for Content
  const contentEditor = useEditor({
    extensions: [StarterKit, Link],
    content: '',
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        content: editor.getHTML()
      }));
    }
  });

  // Fetch terms and conditions function
  const fetchTermsAndConditions = useCallback(async () => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getTermsAndConditions(token);

      if (response.status) {
        const data = response.data || {};
        setTermsData(data);
        setFormData({
          title: data.title || '',
          content: data.content || ''
        });
        // Set content editor content
        if (contentEditor && data.content) {
          contentEditor.commands.setContent(data.content);
        }
      } else {
        setError(response.message || 'Failed to fetch terms and conditions');
      }
    } catch (err) {
      console.error('Error fetching terms and conditions:', err);
      setError('An error occurred while fetching terms and conditions');
    } finally {
      setLoading(false);
    }
  }, [token, contentEditor]);

  useEffect(() => {
    fetchTermsAndConditions();
  }, [fetchTermsAndConditions]);

  // Open edit modal
  const openEditModal = () => {
    setEditModal({ isOpen: true });
    setError('');
    setSuccessMessage('');
    // Ensure editor content is set
    if (contentEditor && termsData?.content) {
      contentEditor.commands.setContent(termsData.content);
    }
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false });
    // Reset form to original data
    if (termsData) {
      setFormData({
        title: termsData.title || '',
        content: termsData.content || ''
      });
      if (contentEditor) {
        contentEditor.commands.setContent(termsData.content || '');
      }
    }
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle update terms and conditions
  const handleUpdateTermsAndConditions = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      if (!formData.title || !formData.content) {
        setError('Title and content are required');
        setUpdating(false);
        return;
      }

      const response = await updateTermsAndConditions(formData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Terms and conditions updated successfully');
        await fetchTermsAndConditions();
        closeEditModal();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update terms and conditions');
      }
    } catch (err) {
      console.error('Error updating terms and conditions:', err);
      setError('An error occurred while updating terms and conditions');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <IconFileText className="w-7 h-7" />
            Terms and Conditions
          </h1>
          <p className="text-gray-600 mt-1">Manage terms and conditions document</p>
        </div>
        <button
          onClick={openEditModal}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <IconEdit className="w-5 h-5" />
          <span>Edit Terms</span>
        </button>
      </div>

      {/* Success/Error Messages */}
      {(successMessage || error) && (
        <div className={`p-4 rounded-lg ${successMessage ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <IconAlertTriangle className="w-5 h-5" />
              <span>{successMessage || error}</span>
            </div>
            <button
              onClick={() => {
                setSuccessMessage('');
                setError('');
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <IconX className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Terms and Conditions Display */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading terms and conditions...</span>
        </div>
      ) : !termsData ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconFileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No terms and conditions found</h3>
          <p className="text-gray-500">Terms and conditions will be displayed here once available.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-bold text-gray-900">{termsData.title || 'Terms and Conditions'}</h2>
            </div>
            <div className="flex items-center space-x-3">
              {termsData.status && (
                <Badge color={termsData.status === 'ACTIVE' ? 'green' : 'gray'}>
                  {termsData.status}
                </Badge>
              )}
              {termsData.version && (
                <Badge color="blue" variant="light">
                  Version {termsData.version}
                </Badge>
              )}
            </div>
          </div>

          <div className="prose max-w-none">
            <div 
              className="text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: termsData.content || '' }}
            />
          </div>

          {termsData.createdAt && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Last updated: {new Date(termsData.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Edit Terms and Conditions Modal */}
      {editModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Terms and Conditions</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateTermsAndConditions} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content <span className="text-red-500">*</span>
                </label>
                <RichTextEditor editor={contentEditor}>
                  <RichTextEditor.Toolbar sticky stickyOffset={60}>
                    <RichTextEditor.ControlsGroup>
                      <RichTextEditor.Bold />
                      <RichTextEditor.Italic />
                      <RichTextEditor.Underline />
                      <RichTextEditor.Strikethrough />
                      <RichTextEditor.ClearFormatting />
                      <RichTextEditor.Highlight />
                    </RichTextEditor.ControlsGroup>

                    <RichTextEditor.ControlsGroup>
                      <RichTextEditor.H1 />
                      <RichTextEditor.H2 />
                      <RichTextEditor.H3 />
                      <RichTextEditor.H4 />
                    </RichTextEditor.ControlsGroup>

                    <RichTextEditor.ControlsGroup>
                      <RichTextEditor.Blockquote />
                      <RichTextEditor.Hr />
                      <RichTextEditor.BulletList />
                      <RichTextEditor.OrderedList />
                    </RichTextEditor.ControlsGroup>

                    <RichTextEditor.ControlsGroup>
                      <RichTextEditor.Link />
                      <RichTextEditor.Unlink />
                    </RichTextEditor.ControlsGroup>
                  </RichTextEditor.Toolbar>

                  <RichTextEditor.Content />
                </RichTextEditor>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {updating && <IconLoader2 className="w-4 h-4 animate-spin" />}
                  <span>{updating ? 'Updating...' : 'Update'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Legal;
