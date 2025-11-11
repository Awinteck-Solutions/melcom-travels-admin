import React, { useState, useEffect, useCallback } from 'react';
import { IconFileText, IconEdit, IconLoader2, IconX, IconAlertTriangle } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getPrivacyPolicy, updatePrivacyPolicy } from '../Features/Auth/services/auth.service';
import { RichTextEditor } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Badge } from '@mantine/core';


const PrivPolicy = () => {
    const { token } = useGlobalContext();
    const [privacyData, setPrivacyData] = useState(null);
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

    // Fetch privacy policy function
    const fetchPrivacyPolicy = useCallback(async () => {
        if (!token) {
            setError('Authentication required');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await getPrivacyPolicy(token);

            console.log('response', response)
            if (response.status) {
                const data = response.data || {};
                console.log('data', data)
                setPrivacyData(data);
                setFormData({
                    title: data.title || '',
                    content: data.content || ''
                });
                // Set content editor content
                if (contentEditor && data.content) {
                    contentEditor.commands.setContent(data.content);
                }
            } else {
                setError(response.message || 'Failed to fetch privacy policy');
            }
        } catch (err) {
            console.error('Error fetching privacy policy:', err);
            setError('An error occurred while fetching privacy policy');
        } finally {
            setLoading(false);
        }
    }, [token, contentEditor]);

    useEffect(() => {
        if (token) {
            fetchPrivacyPolicy();
        }
    }, [token, fetchPrivacyPolicy]);

    // Open edit modal
    const openEditModal = () => {
        setEditModal({ isOpen: true });
        setError('');
        setSuccessMessage('');
        // Ensure editor content is set
        if (contentEditor && privacyData?.content) {
            contentEditor.commands.setContent(privacyData.content);
        }
    };


    // Close edit modal
    const closeEditModal = () => {
        setEditModal({ isOpen: false });
        // Reset form to original data
        if (privacyData) {
            setFormData({
                title: privacyData.title || '',
                content: privacyData.content || ''
            });
            if (contentEditor) {
                contentEditor.commands.setContent(privacyData.content || '');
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


    // Handle update privacy policy
    const handleUpdatePrivacyPolicy = async (e) => {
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

            const response = await updatePrivacyPolicy(formData, token);

            if (response.status) {
                setSuccessMessage(response.message || 'Privacy policy updated successfully');
                await fetchPrivacyPolicy();
                closeEditModal();
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setError(response.message || 'Failed to update privacy policy');
            }
        } catch (err) {
            console.error('Error updating privacy policy:', err);
            setError('An error occurred while updating privacy policy');
        } finally {
            setUpdating(false);
        }
    };


    return <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <IconFileText className="w-7 h-7" />
                    Privacy Policy
                </h1>
                <p className="text-gray-600 mt-1">Manage privacy policy document</p>
            </div>
            <button
                onClick={openEditModal}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
                <IconEdit className="w-5 h-5" />
                <span>Edit Policy</span>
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

        {/* Privacy Policy Display */}
        {loading ? (
            <div className="flex items-center justify-center py-12">
                <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <span className="ml-3 text-gray-600">Loading privacy policy...</span>
            </div>
        ) : !privacyData ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <IconFileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No privacy policy found</h3>
                <p className="text-gray-500">Privacy policy will be displayed here once available.</p>
            </div>
        ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                        <h2 className="text-xl font-bold text-gray-900">{privacyData.title || 'Privacy Policy'}</h2>
                    </div>
                    <div className="flex items-center space-x-3">
                        {privacyData.status && (
                            <Badge color={privacyData.status === 'ACTIVE' ? 'green' : 'gray'}>
                                {privacyData.status}
                            </Badge>
                        )}
                        {privacyData.version && (
                            <Badge color="blue" variant="light">
                                Version {privacyData.version}
                            </Badge>
                        )}
                    </div>
                </div>

                <div className="prose max-w-none">
                    <div
                        className="text-gray-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: privacyData.content || '' }}
                    />
                </div>

                {privacyData.createdAt && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <p className="text-sm text-gray-500">
                            Last updated: {new Date(privacyData.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                    </div>
                )}
            </div>
        )}

        {/* Edit Privacy Policy Modal */}
        {editModal.isOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Edit Privacy Policy</h2>
                        <button
                            onClick={closeEditModal}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <IconX className="w-6 h-6" />
                        </button>
                    </div>
                    <form onSubmit={handleUpdatePrivacyPolicy} className="p-6 space-y-4">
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
    </div>;
};

export default PrivPolicy;