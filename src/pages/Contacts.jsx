import { useState, useEffect } from 'react';
import apiClient from '../api/client';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewingContact, setViewingContact] = useState(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/contacts');
      setContacts(response.data.contacts || []);
    } catch (error) {
      setLoadError(true);
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (contactId, contactName) => {
    if (window.confirm(`Delete contact from ${contactName}?`)) {
      try {
        await apiClient.delete(`/api/contacts/${contactId}`);
        fetchContacts();
        setViewingContact(null);
      } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Failed to delete contact');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loadError) return (
    <div className="min-h-screen bg-black text-white">
      <main className="p-8" role="alert">Couldn’t load contacts. <button className="underline" onClick={() => window.location.reload()}>Try again</button></main>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-6">Contact Messages</h1>

        <div className="bg-[#1a1a1a] rounded-lg overflow-hidden">
          {contacts.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No contact messages yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-900">
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{contact.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{contact.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{contact.phone || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs truncate text-sm text-gray-300">
                          {contact.message}
                        </div>
                        <button
                          onClick={() => setViewingContact(contact)}
                          className="text-xs text-white underline hover:no-underline mt-1"
                        >
                          View Full
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">{formatDate(contact.createdAt)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleDelete(contact.id, contact.name)}
                          className="px-3 py-1 bg-white hover:bg-gray-200 text-black text-sm rounded font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Message Modal */}
      {viewingContact && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50" onClick={() => setViewingContact(null)}>
          <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-2xl w-full border border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">Contact Message</h2>
              <button onClick={() => setViewingContact(null)} className="text-gray-400 hover:text-white text-2xl">×</button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-gray-400 text-sm">From:</span>
                <p className="font-medium">{viewingContact.name}</p>
              </div>
              <div>
                <span className="text-gray-400 text-sm">Email:</span>
                <p className="text-white">{viewingContact.email}</p>
              </div>
              {viewingContact.phone && (
                <div>
                  <span className="text-gray-400 text-sm">Phone:</span>
                  <p>{viewingContact.phone}</p>
                </div>
              )}
              <div>
                <span className="text-gray-400 text-sm">Date:</span>
                <p>{formatDate(viewingContact.createdAt)}</p>
              </div>
              <div>
                <span className="text-gray-400 text-sm">Message:</span>
                <p className="mt-2 whitespace-pre-wrap bg-black p-4 rounded border border-gray-700">{viewingContact.message}</p>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => handleDelete(viewingContact.id, viewingContact.name)}
                className="px-4 py-2 bg-white hover:bg-gray-200 text-black rounded font-medium"
              >
                Delete
              </button>
              <button
                onClick={() => setViewingContact(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
