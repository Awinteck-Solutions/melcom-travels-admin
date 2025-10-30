import React from 'react';
import { IconArticle, IconPlus, IconSearch, IconFilter } from '@tabler/icons-react';

const Blogs = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
          <p className="text-gray-600">Manage blog posts and content</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
          <IconPlus className="w-4 h-4" />
          <span>New Post</span>
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center py-12">
          <IconArticle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Blog Management</h3>
          <p className="text-gray-500">Blog management interface will be implemented here.</p>
        </div>
      </div>
    </div>
  );
};

export default Blogs;
