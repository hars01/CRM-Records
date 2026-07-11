'use client';

import React, { useState } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  useToast,
  Flex,
  Icon,
  Textarea,
  SimpleGrid
} from '@chakra-ui/react';
import { FiUpload, FiUserPlus } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import { ImportCsvModal } from '@/components/ImportCsvModal.jsx';
import api from '@/utils/api.js';

export default function GenerateLeadsPage() {
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'NEW',
    notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post('/leads', formData);
      toast({
        title: 'Lead created.',
        description: 'The lead has been successfully added to the system.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      setFormData({ name: '', email: '', phone: '', status: 'NEW', notes: '' });
    } catch (error) {
      toast({
        title: 'Error creating lead.',
        description: error.response?.data?.error || error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Flex justify="space-between" align="center" mb={8}>
          <Box>
            <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
              Generate Leads
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Manually add new leads or bulk import them using our AI CSV Importer.
            </Text>
          </Box>
          <Button
            leftIcon={<Icon as={FiUpload} />}
            colorScheme="teal"
            onClick={() => setIsModalOpen(true)}
          >
            Import CSV
          </Button>
        </Flex>

        <Box bg="white" p={8} borderRadius="xl" border="1px" borderColor="gray.200" shadow="sm">
          <Flex align="center" mb={6}>
            <Icon as={FiUserPlus} boxSize={5} color="teal.500" mr={3} />
            <Heading size="md" fontWeight={700}>
              Manual Lead Entry
            </Heading>
          </Flex>

          <form onSubmit={handleSubmit}>
            <VStack spacing={6} align="stretch">
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                <FormControl isRequired>
                  <FormLabel>Full Name</FormLabel>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    focusBorderColor="teal.500"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Email Address</FormLabel>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    focusBorderColor="teal.500"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Phone Number</FormLabel>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 234 567 8900"
                    focusBorderColor="teal.500"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Status</FormLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    focusBorderColor="teal.500"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="PROPOSAL">Proposal</option>
                    <option value="WON">Won</option>
                    <option value="LOST">Lost</option>
                  </Select>
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel>Notes</FormLabel>
                <Textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add any additional notes about this lead..."
                  focusBorderColor="teal.500"
                  rows={4}
                />
              </FormControl>

              <Flex justify="flex-end">
                <Button
                  type="submit"
                  colorScheme="teal"
                  size="lg"
                  isLoading={isLoading}
                  loadingText="Saving..."
                >
                  Save Lead
                </Button>
              </Flex>
            </VStack>
          </form>
        </Box>
      </Box>

      <ImportCsvModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </DashboardLayout>
  );
}
