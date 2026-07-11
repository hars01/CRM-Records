'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Badge, 
  IconButton, useToast, Spinner, Modal, ModalOverlay, ModalContent, ModalHeader,
  ModalBody, ModalCloseButton, ModalFooter, FormControl, FormLabel, Input, Select, Switch, VStack, Icon
} from '@chakra-ui/react';
import { FiPlus, FiEdit2, FiTrash2, FiList } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';

export default function CRMFieldsPage() {
  const toast = useToast();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ 
    id: null, name: '', label: '', type: 'TEXT', required: false, displayOrder: 0, options: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      setLoading(true);
      const res = await api.get('/crm-fields');
      setFields(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching CRM fields', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (field = null) => {
    if (field) {
      setFormData({ 
        id: field._id, name: field.name, label: field.label, type: field.type, 
        required: field.required, displayOrder: field.displayOrder, 
        options: field.options ? field.options.join(', ') : '' 
      });
    } else {
      setFormData({ 
        id: null, name: '', label: '', type: 'TEXT', required: false, displayOrder: 0, options: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const payload = { ...formData };
      if (payload.type === 'DROPDOWN' || payload.type === 'RADIO') {
        payload.options = payload.options.split(',').map(s => s.trim()).filter(Boolean);
      } else {
        payload.options = [];
      }
      
      if (formData.id) {
        await api.put(`/crm-fields/${formData.id}`, payload);
        toast({ title: 'Field updated', status: 'success' });
      } else {
        await api.post('/crm-fields', payload);
        toast({ title: 'Field created', status: 'success' });
      }
      setIsModalOpen(false);
      fetchFields();
    } catch (err) {
      toast({ title: 'Error saving field', description: err.message, status: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this field?')) return;
    try {
      await api.delete(`/crm-fields/${id}`);
      toast({ title: 'Field deleted', status: 'success' });
      fetchFields();
    } catch (err) {
      toast({ title: 'Error deleting field', description: err.message, status: 'error' });
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Flex justify="space-between" align="center" mb={8}>
          <Box>
            <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
              CRM Fields
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Customize dynamic fields to capture specific lead information.
            </Text>
          </Box>
          <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={() => handleOpenModal()}>
            Add Custom Field
          </Button>
        </Flex>

        <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
          {loading ? (
            <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={4}>INTERNAL NAME</Th>
                  <Th py={4}>LABEL</Th>
                  <Th py={4}>TYPE</Th>
                  <Th py={4}>REQUIRED</Th>
                  <Th py={4}>ORDER</Th>
                  <Th py={4}>ACTIONS</Th>
                </Tr>
              </Thead>
              <Tbody>
                {fields.length === 0 ? (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10} color="gray.500">No custom fields created yet.</Td>
                  </Tr>
                ) : (
                  fields.map(field => (
                    <Tr key={field._id} _hover={{ bg: 'gray.50' }}>
                      <Td py={4} fontWeight="bold" color="gray.600">
                        <Flex align="center">
                          <Icon as={FiList} mr={3} color="gray.400" />
                          {field.name}
                        </Flex>
                      </Td>
                      <Td py={4}>{field.label}</Td>
                      <Td py={4}>
                        <Badge colorScheme="gray" borderRadius="md">{field.type}</Badge>
                      </Td>
                      <Td py={4}>{field.required ? 'Yes' : 'No'}</Td>
                      <Td py={4}>{field.displayOrder}</Td>
                      <Td py={4}>
                        <Flex gap={2}>
                          <IconButton aria-label="Edit" icon={<FiEdit2 />} size="sm" variant="ghost" onClick={() => handleOpenModal(field)} />
                          <IconButton aria-label="Delete" icon={<FiTrash2 />} size="sm" variant="ghost" colorScheme="red" onClick={() => handleDelete(field._id)} />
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
          <ModalHeader>{formData.id ? 'Edit CRM Field' : 'Add CRM Field'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel>Internal Name (no spaces)</FormLabel>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value.replace(/\s+/g, '_')})} placeholder="e.g. company_size" />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Display Label</FormLabel>
                <Input value={formData.label} onChange={(e) => setFormData({...formData, label: e.target.value})} placeholder="e.g. Company Size" />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Field Type</FormLabel>
                <Select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                  <option value="TEXT">Text</option>
                  <option value="TEXTAREA">Textarea</option>
                  <option value="DROPDOWN">Dropdown</option>
                  <option value="CHECKBOX">Checkbox</option>
                  <option value="RADIO">Radio</option>
                  <option value="DATE">Date</option>
                  <option value="NUMBER">Number</option>
                </Select>
              </FormControl>
              
              {(formData.type === 'DROPDOWN' || formData.type === 'RADIO') && (
                <FormControl isRequired>
                  <FormLabel>Options (comma separated)</FormLabel>
                  <Input value={formData.options} onChange={(e) => setFormData({...formData, options: e.target.value})} placeholder="e.g. Small, Medium, Large" />
                </FormControl>
              )}
              
              <Flex gap={6}>
                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0">Required?</FormLabel>
                  <Switch isChecked={formData.required} onChange={(e) => setFormData({...formData, required: e.target.checked})} colorScheme="teal" />
                </FormControl>
                
                <FormControl>
                  <FormLabel>Display Order</FormLabel>
                  <Input type="number" value={formData.displayOrder} onChange={(e) => setFormData({...formData, displayOrder: parseInt(e.target.value) || 0})} />
                </FormControl>
              </Flex>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button colorScheme="teal" onClick={handleSave} isLoading={isSaving}>Save Field</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
