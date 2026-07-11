'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, VStack, SimpleGrid, 
  FormControl, FormLabel, Input, useToast, Spinner, Select, Divider, Badge
} from '@chakra-ui/react';
import { FiSave, FiBriefcase } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';

export default function BusinessCenterPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    companyName: '',
    gstNumber: '',
    address: '',
    timezone: 'UTC',
    currency: 'USD',
  });

  useEffect(() => {
    fetchBusiness();
  }, []);

  const fetchBusiness = async () => {
    try {
      setLoading(true);
      const res = await api.get('/business');
      if (res.data.data) {
        setFormData({
          companyName: res.data.data.companyName || '',
          gstNumber: res.data.data.gstNumber || '',
          address: res.data.data.address || '',
          timezone: res.data.data.timezone || 'UTC',
          currency: res.data.data.currency || 'USD',
        });
      }
    } catch (err) {
      toast({ title: 'Error fetching business info', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await api.put('/business', formData);
      toast({ title: 'Business information updated', status: 'success' });
    } catch (err) {
      toast({ title: 'Error saving', description: err.message, status: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Flex align="center" mb={2}>
          <Box bg="teal.100" p={2} borderRadius="md" mr={3}>
            <FiBriefcase color="#319795" size={24} />
          </Box>
          <Heading size="lg" fontWeight={800} color="gray.800">
            Business Center
          </Heading>
        </Flex>
        <Text color="gray.500" fontSize="sm" mb={8} ml={14}>
          Manage your company details, billing, and global settings.
        </Text>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <Flex gap={8} direction={{ base: 'column', lg: 'row' }}>
            <Box flex="2">
              <Box bg="white" p={8} borderRadius="xl" border="1px" borderColor="gray.200">
                <Heading size="md" mb={6}>Company Information</Heading>
                <form onSubmit={handleSave}>
                  <VStack spacing={6} align="stretch">
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      <FormControl isRequired>
                        <FormLabel>Company Name</FormLabel>
                        <Input 
                          value={formData.companyName} 
                          onChange={(e) => setFormData({...formData, companyName: e.target.value})} 
                          placeholder="e.g. Acme Corp" 
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel>Tax / GST Number</FormLabel>
                        <Input 
                          value={formData.gstNumber} 
                          onChange={(e) => setFormData({...formData, gstNumber: e.target.value})} 
                          placeholder="Tax ID" 
                        />
                      </FormControl>
                    </SimpleGrid>

                    <FormControl>
                      <FormLabel>Registered Address</FormLabel>
                      <Input 
                        value={formData.address} 
                        onChange={(e) => setFormData({...formData, address: e.target.value})} 
                        placeholder="123 Main St, City, Country" 
                      />
                    </FormControl>

                    <Divider my={2} />

                    <Heading size="sm" mb={2}>Localization Settings</Heading>
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                      <FormControl>
                        <FormLabel>Default Timezone</FormLabel>
                        <Select value={formData.timezone} onChange={(e) => setFormData({...formData, timezone: e.target.value})}>
                          <option value="UTC">UTC</option>
                          <option value="America/New_York">Eastern Time (US & Canada)</option>
                          <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                          <option value="Europe/London">London</option>
                          <option value="Asia/Kolkata">India Standard Time (IST)</option>
                        </Select>
                      </FormControl>
                      <FormControl>
                        <FormLabel>Default Currency</FormLabel>
                        <Select value={formData.currency} onChange={(e) => setFormData({...formData, currency: e.target.value})}>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="INR">INR (₹)</option>
                          <option value="AUD">AUD ($)</option>
                        </Select>
                      </FormControl>
                    </SimpleGrid>

                    <Flex justify="flex-end" mt={4}>
                      <Button type="submit" colorScheme="teal" size="lg" leftIcon={<FiSave />} isLoading={isSaving}>
                        Save Changes
                      </Button>
                    </Flex>
                  </VStack>
                </form>
              </Box>
            </Box>

            <Box flex="1">
              <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" mb={6}>
                <Heading size="md" mb={4}>Subscription & Billing</Heading>
                <Box p={4} bg="gray.50" borderRadius="lg" mb={4} border="1px" borderColor="gray.200">
                  <Text fontSize="sm" color="gray.500" mb={1}>Current Plan</Text>
                  <Flex justify="space-between" align="center">
                    <Text fontWeight="bold" fontSize="lg">Pro Annual</Text>
                    <Badge colorScheme="green">Active</Badge>
                  </Flex>
                </Box>
                <Button w="100%" variant="outline" colorScheme="teal" mb={3}>Manage Subscription</Button>
                <Button w="100%" variant="ghost" colorScheme="gray">View Invoices</Button>
              </Box>
            </Box>
          </Flex>
        )}
      </Box>
    </DashboardLayout>
  );
}
