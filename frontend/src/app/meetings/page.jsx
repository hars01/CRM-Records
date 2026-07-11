'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Badge, 
  IconButton, useToast, Spinner, Modal, ModalOverlay, ModalContent, ModalHeader,
  ModalBody, ModalCloseButton, ModalFooter, FormControl, FormLabel, Input, Select,
  SimpleGrid, Icon, Textarea
} from '@chakra-ui/react';
import { FiPlus, FiEdit2, FiTrash2, FiCalendar, FiCheck, FiX } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';
import { format } from 'date-fns';
import { useAuth } from '@/context/AuthContext';

export default function MeetingsPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ 
    id: null, title: '', description: '', date: '', time: '', attendees: [], status: 'Scheduled', notes: '' 
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchMeetings();
    if (user?.role === 'OWNER' || user?.role === 'MANAGER') {
      fetchUsers();
    }
  }, [user]);

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/meetings');
      setMeetings(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching meetings', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) {}
  };

  const handleOpenModal = (meeting = null) => {
    if (meeting) {
      setFormData({ 
        id: meeting._id, title: meeting.title, description: meeting.description || '', 
        date: meeting.date.substring(0, 10), time: meeting.time, 
        attendees: meeting.attendees.map(a => a._id), status: meeting.status, notes: meeting.notes || '' 
      });
    } else {
      setFormData({ id: null, title: '', description: '', date: '', time: '', attendees: [], status: 'Scheduled', notes: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      if (formData.id) {
        await api.put(`/meetings/${formData.id}`, formData);
        toast({ title: 'Meeting updated', status: 'success' });
      } else {
        await api.post('/meetings', formData);
        toast({ title: 'Meeting created', status: 'success' });
      }
      setIsModalOpen(false);
      fetchMeetings();
    } catch (err) {
      toast({ title: 'Error saving meeting', description: err.message, status: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return;
    try {
      await api.delete(`/meetings/${id}`);
      toast({ title: 'Meeting deleted', status: 'success' });
      fetchMeetings();
    } catch (err) {
      toast({ title: 'Error deleting meeting', description: err.message, status: 'error' });
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/meetings/${id}`, { status });
      toast({ title: `Meeting marked as ${status}`, status: 'success' });
      fetchMeetings();
    } catch (err) {
      toast({ title: 'Error updating status', description: err.message, status: 'error' });
    }
  };

  const canManage = user?.role === 'OWNER' || user?.role === 'MANAGER';

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Flex justify="space-between" align="center" mb={8}>
          <Box>
            <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
              Meetings
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Manage your schedule and team meetings.
            </Text>
          </Box>
          {canManage && (
            <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={() => handleOpenModal()}>
              Schedule Meeting
            </Button>
          )}
        </Flex>

        <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
          {loading ? (
            <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={4}>TITLE</Th>
                  <Th py={4}>DATE & TIME</Th>
                  <Th py={4}>ATTENDEES</Th>
                  <Th py={4}>STATUS</Th>
                  <Th py={4}>ACTIONS</Th>
                </Tr>
              </Thead>
              <Tbody>
                {meetings.length === 0 ? (
                  <Tr>
                    <Td colSpan={5} textAlign="center" py={10} color="gray.500">No meetings found.</Td>
                  </Tr>
                ) : (
                  meetings.map(meeting => (
                    <Tr key={meeting._id} _hover={{ bg: 'gray.50' }}>
                      <Td py={4} fontWeight="bold">
                        <Flex align="center">
                          <Box bg="teal.100" p={2} borderRadius="full" mr={3} color="teal.600"><Icon as={FiCalendar} /></Box>
                          <Box>
                            <Text>{meeting.title}</Text>
                            {meeting.description && <Text fontSize="xs" color="gray.500" fontWeight="normal">{meeting.description}</Text>}
                          </Box>
                        </Flex>
                      </Td>
                      <Td py={4} color="gray.600">
                        {format(new Date(meeting.date), 'MMM d, yyyy')} <br/>
                        <Text fontSize="xs">{meeting.time}</Text>
                      </Td>
                      <Td py={4} color="gray.600">
                        {meeting.attendees.map(a => a.name).join(', ') || 'None'}
                      </Td>
                      <Td py={4}>
                        <Badge 
                          colorScheme={meeting.status === 'Completed' ? 'green' : meeting.status === 'Cancelled' ? 'red' : 'blue'} 
                          variant="subtle" px={2} py={1} borderRadius="md"
                        >
                          {meeting.status}
                        </Badge>
                      </Td>
                      <Td py={4}>
                        <Flex gap={2}>
                          {canManage && (
                            <>
                              <IconButton aria-label="Edit" icon={<FiEdit2 />} size="sm" variant="ghost" onClick={() => handleOpenModal(meeting)} />
                              <IconButton aria-label="Delete" icon={<FiTrash2 />} size="sm" variant="ghost" colorScheme="red" onClick={() => handleDelete(meeting._id)} />
                            </>
                          )}
                          {!canManage && meeting.status === 'Scheduled' && (
                            <>
                              <IconButton aria-label="Accept/Complete" icon={<FiCheck />} size="sm" variant="ghost" colorScheme="green" onClick={() => handleStatusChange(meeting._id, 'Completed')} title="Mark Completed" />
                              <IconButton aria-label="Reject/Cancel" icon={<FiX />} size="sm" variant="ghost" colorScheme="red" onClick={() => handleStatusChange(meeting._id, 'Cancelled')} title="Reject" />
                            </>
                          )}
                        </Flex>
                      </Td>
                    </Tr>
                  ))
                )}
              </Tbody>
            </Table>
          )}
        </Box>
      </Box>

      {/* Add/Edit Modal */}
      {canManage && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>{formData.id ? 'Edit Meeting' : 'Schedule Meeting'}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <SimpleGrid columns={1} spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Title</FormLabel>
                  <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                </FormControl>
                <FormControl>
                  <FormLabel>Description</FormLabel>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                </FormControl>
                <SimpleGrid columns={2} spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Date</FormLabel>
                    <Input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Time</FormLabel>
                    <Input type="time" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} />
                  </FormControl>
                </SimpleGrid>
                <FormControl>
                  <FormLabel>Attendees</FormLabel>
                  <Select 
                    multiple 
                    h="120px"
                    value={formData.attendees} 
                    onChange={(e) => {
                      const options = [...e.target.selectedOptions];
                      const values = options.map(option => option.value);
                      setFormData({...formData, attendees: values});
                    }}
                  >
                    {users.map(u => (
                      <option key={u._id} value={u._id}>{u.name} ({u.role.replace('_', ' ')})</option>
                    ))}
                  </Select>
                  <Text fontSize="xs" color="gray.500" mt={1}>Hold Ctrl/Cmd to select multiple</Text>
                </FormControl>
                {formData.id && (
                  <FormControl>
                    <FormLabel>Status</FormLabel>
                    <Select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </Select>
                  </FormControl>
                )}
                <FormControl>
                  <FormLabel>Notes</FormLabel>
                  <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
                </FormControl>
              </SimpleGrid>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button colorScheme="teal" onClick={handleSave} isLoading={isSaving}>Save Meeting</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </DashboardLayout>
  );
}
