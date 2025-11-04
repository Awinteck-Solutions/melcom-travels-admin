import React, { useState, useEffect, useCallback } from 'react';
import { IconContract, IconEdit, IconLoader2, IconX, IconAlertTriangle, IconMail, IconPhone, IconMapPin, IconClock, IconBrandFacebook, IconBrandTwitter, IconBrandInstagram, IconBrandLinkedin, IconBrandYoutube } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getContactInfo, updateContactInfo } from '../Features/Auth/services/auth.service';
import { Badge } from '@mantine/core';

const Contact = () => {
  const { token } = useGlobalContext();
  const [contactInfo, setContactInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editModal, setEditModal] = useState({ isOpen: false });
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    address: '',
    phone: '',
    email: '',
    whatsapp: '',
    workingHours: '',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: ''
    },
    status: 'ACTIVE'
  });

  // Fetch contact info function
  const fetchContactInfo = useCallback(async () => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getContactInfo(token);

      if (response.status) {
        const data = response.data || {};
        setContactInfo(data);
        setFormData({
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          whatsapp: data.whatsapp || '',
          workingHours: data.workingHours || '',
          socialMedia: {
            facebook: data.socialMedia?.facebook || '',
            twitter: data.socialMedia?.twitter || '',
            instagram: data.socialMedia?.instagram || '',
            linkedin: data.socialMedia?.linkedin || '',
            youtube: data.socialMedia?.youtube || ''
          },
          status: data.status || 'ACTIVE'
        });
      } else {
        setError(response.message || 'Failed to fetch contact info');
      }
    } catch (err) {
      console.error('Error fetching contact info:', err);
      setError('An error occurred while fetching contact info');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchContactInfo();
  }, [fetchContactInfo]);

  // Open edit modal
  const openEditModal = () => {
    setEditModal({ isOpen: true });
    setError('');
    setSuccessMessage('');
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('socialMedia.')) {
      const socialMediaField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        socialMedia: {
          ...prev.socialMedia,
          [socialMediaField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle update contact info
  const handleUpdateContactInfo = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      const response = await updateContactInfo(formData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Contact info updated successfully');
        await fetchContactInfo();
        closeEditModal();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update contact info');
      }
    } catch (err) {
      console.error('Error updating contact info:', err);
      setError('An error occurred while updating contact info');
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
            <IconContract className="w-7 h-7" />
            Contact Us
          </h1>
          <p className="text-gray-600 mt-1">Manage contact information and social media links</p>
        </div>
        <button
          onClick={openEditModal}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <IconEdit className="w-5 h-5" />
          <span>Edit Contact Info</span>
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

      {/* Contact Info Display */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading contact info...</span>
        </div>
      ) : !contactInfo ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconContract className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contact info found</h3>
          <p className="text-gray-500">Contact information will be displayed here once available.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Badge color={contactInfo.status === 'ACTIVE' ? 'green' : 'gray'}>
                {contactInfo.status || 'N/A'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
              
              <div className="flex items-start space-x-3">
                <IconMapPin className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Address</p>
                  <p className="text-gray-900">{contactInfo.address || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <IconPhone className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Phone</p>
                  <p className="text-gray-900">{contactInfo.phone || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <IconMail className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p className="text-gray-900">{contactInfo.email || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <IconPhone className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">WhatsApp</p>
                  <p className="text-gray-900">{contactInfo.whatsapp || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <IconClock className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Working Hours</p>
                  <p className="text-gray-900">{contactInfo.workingHours || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Social Media</h2>
              
              {contactInfo.socialMedia && (
                <>
                  {contactInfo.socialMedia.facebook && (
                    <div className="flex items-center space-x-3">
                      <IconBrandFacebook className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">Facebook</p>
                        <a
                          href={contactInfo.socialMedia.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {contactInfo.socialMedia.facebook}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.socialMedia.twitter && (
                    <div className="flex items-center space-x-3">
                      <IconBrandTwitter className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">Twitter</p>
                        <a
                          href={contactInfo.socialMedia.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {contactInfo.socialMedia.twitter}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.socialMedia.instagram && (
                    <div className="flex items-center space-x-3">
                      <IconBrandInstagram className="w-5 h-5 text-pink-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">Instagram</p>
                        <a
                          href={contactInfo.socialMedia.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {contactInfo.socialMedia.instagram}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.socialMedia.linkedin && (
                    <div className="flex items-center space-x-3">
                      <IconBrandLinkedin className="w-5 h-5 text-blue-700 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">LinkedIn</p>
                        <a
                          href={contactInfo.socialMedia.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {contactInfo.socialMedia.linkedin}
                        </a>
                      </div>
                    </div>
                  )}

                  {contactInfo.socialMedia.youtube && (
                    <div className="flex items-center space-x-3">
                      <IconBrandYoutube className="w-5 h-5 text-red-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">YouTube</p>
                        <a
                          href={contactInfo.socialMedia.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {contactInfo.socialMedia.youtube}
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Contact Info Modal */}
      {editModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Contact Info</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateContactInfo} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter phone number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter email address"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleFormChange}
                    placeholder="Enter WhatsApp number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Working Hours <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="workingHours"
                    value={formData.workingHours}
                    onChange={handleFormChange}
                    required
                    placeholder="e.g., Available 8 AM - 10 PM GMT"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media Links</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Facebook
                    </label>
                    <input
                      type="url"
                      name="socialMedia.facebook"
                      value={formData.socialMedia.facebook}
                      onChange={handleFormChange}
                      placeholder="Enter Facebook URL"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Twitter
                    </label>
                    <input
                      type="url"
                      name="socialMedia.twitter"
                      value={formData.socialMedia.twitter}
                      onChange={handleFormChange}
                      placeholder="Enter Twitter URL"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Instagram
                    </label>
                    <input
                      type="url"
                      name="socialMedia.instagram"
                      value={formData.socialMedia.instagram}
                      onChange={handleFormChange}
                      placeholder="Enter Instagram URL"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="socialMedia.linkedin"
                      value={formData.socialMedia.linkedin}
                      onChange={handleFormChange}
                      placeholder="Enter LinkedIn URL"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      YouTube
                    </label>
                    <input
                      type="url"
                      name="socialMedia.youtube"
                      value={formData.socialMedia.youtube}
                      onChange={handleFormChange}
                      placeholder="Enter YouTube URL"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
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

export default Contact;
