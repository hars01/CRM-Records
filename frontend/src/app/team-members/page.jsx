'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Badge, 
  IconButton, useToast, Spinner, Modal, ModalOverlay, ModalContent, ModalHeader,
  ModalBody, ModalCloseButton, ModalFooter, FormControl, FormLabel, Input, Select,
  SimpleGrid, Icon
} from '@chakra-ui/react';
import { FiPlus, FiEdit2, FiTrash2, FiUser } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';
import { format } from 'date-fns';
import { useAuth } from '@/context/AuthContext';

export default function TeamMembersPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ id: null, name: '', email: '', password: '', role: 'SALES_EXECUTIVE', department: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching users', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user = null) => {
    if (user) {
      setFormData({ id: user._id, name: user.name, email: user.email, password: '', role: user.role, department: user.department || '' });
    } else {
      setFormData({ id: null, name: '', email: '', password: '', role: 'SALES_EXECUTIVE', department: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      if (formData.id) {
        // Update
        const payload = { ...formData };
        if (!payload.password) delete payload.password; // don't update password if empty
        await api.put(`/users/${formData.id}`, payload);
        toast({ title: 'User updated', status: 'success' });
      } else {
        // Create
        if (!formData.password) throw new Error('Password is required for new users');
        await api.post('/users', formData);
        toast({ title: 'User created', status: 'success' });
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast({ title: 'Error saving user', description: err.message, status: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast({ title: 'User deleted', status: 'success' });
      fetchUsers();
    } catch (err) {
      toast({ title: 'Error deleting user', description: err.message, status: 'error' });
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'OWNER': return 'purple';
      case 'MANAGER': return 'blue';
      case 'SALES_EXECUTIVE': return 'green';
      case 'SUPPORT': return 'orange';
      default: return 'gray';
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Flex justify="space-between" align="center" mb={8}>
          <Box>
            <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
              Team Members
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Manage your team, assign roles, and control access permissions.
            </Text>
          </Box>
          <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={() => handleOpenModal()}>
            Add Member
          </Button>
        </Flex>

        <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
          {loading ? (
            <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={4}>NAME</Th>
                  <Th py={4}>EMAIL</Th>
                  <Th py={4}>ROLE</Th>
                  <Th py={4}>DEPARTMENT</Th>
                  <Th py={4}>JOINED</Th>
                  <Th py={4}>ACTIONS</Th>
                </Tr>
              </Thead>
              <Tbody>
                {users.length === 0 ? (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10} color="gray.500">No team members found.</Td>
                  </Tr>
                ) : (
                  users.map(user => (
                    <Tr key={user._id} _hover={{ bg: 'gray.50' }}>
                      <Td py={4} fontWeight="bold">
                        <Flex align="center">
                          <Box bg="gray.100" p={2} borderRadius="full" mr={3}><Icon as={FiUser} /></Box>
                          {user.name}
                        </Flex>
                      </Td>
                      <Td py={4} color="gray.600">{user.email}</Td>
                      <Td py={4}>
                        <Badge colorScheme={getRoleColor(user.role)} variant="subtle" px={2} py={1} borderRadius="md">
                          {user.role.replace('_', ' ')}
                        </Badge>
                      </Td>
                      <Td py={4} color="gray.600">{user.department || '—'}</Td>
                      <Td py={4} color="gray.600">{format(new Date(user.createdAt), 'MMM d, yyyy')}</Td>
                      <Td py={4}>
                        <Flex gap={2}>
                          <IconButton aria-label="Edit" icon={<FiEdit2 />} size="sm" variant="ghost" onClick={() => handleOpenModal(user)} />
                          <IconButton aria-label="Delete" icon={<FiTrash2 />} size="sm" variant="ghost" colorScheme="red" onClick={() => handleDelete(user._id)} />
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
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{formData.id ? 'Edit Team Member' : 'Add Team Member'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <SimpleGrid columns={1} spacing={4}>
              <FormControl isRequired>
                <FormLabel>Name</FormLabel>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Email</FormLabel>
                <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </FormControl>
              <FormControl isRequired={!formData.id}>
                <FormLabel>{formData.id ? 'New Password (leave blank to keep current)' : 'Password'}</FormLabel>
                <Input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Role</FormLabel>
                <Select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  {user?.role === 'OWNER' && <option value="MANAGER">Manager</option>}
                  <option value="SALES_EXECUTIVE">Sales Executive</option>
                  <option value="SUPPORT">Support</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Department</FormLabel>
                <Input value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} />
              </FormControl>
            </SimpleGrid>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button colorScheme="teal" onClick={handleSave} isLoading={isSaving}>Save</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
