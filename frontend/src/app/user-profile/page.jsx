'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, VStack, SimpleGrid, 
  FormControl, FormLabel, Input, useToast, Spinner, Avatar, 
  Divider, IconButton, InputGroup, InputRightElement
} from '@chakra-ui/react';
import { FiSave, FiUser, FiCamera, FiEye, FiEyeOff } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';

export default function UserProfilePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    department: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/profile');
      if (res.data.data) {
        setFormData({
          name: res.data.data.name || '',
          email: res.data.data.email || '',
          password: '',
          role: res.data.data.role || '',
          department: res.data.data.department || ''
        });
      }
    } catch (err) {
      toast({ title: 'Error fetching profile', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const payload = { ...formData };
      if (!payload.password) delete payload.password;
      
      await api.put('/profile', payload);
      toast({ title: 'Profile updated successfully', status: 'success' });
      setFormData(prev => ({ ...prev, password: '' })); // clear password field
    } catch (err) {
      toast({ title: 'Error saving profile', description: err.message, status: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.md" mx="auto">
        <Flex align="center" mb={2}>
          <Box bg="teal.100" p={2} borderRadius="md" mr={3}>
            <FiUser color="#319795" size={24} />
          </Box>
          <Heading size="lg" fontWeight={800} color="gray.800">
            My Profile
          </Heading>
        </Flex>
        <Text color="gray.500" fontSize="sm" mb={8} ml={14}>
          Manage your personal information, avatar, and security settings.
        </Text>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <Box bg="white" p={8} borderRadius="xl" border="1px" borderColor="gray.200">
            <form onSubmit={handleSave}>
              <VStack spacing={6} align="stretch">
                
                {/* Avatar Section */}
                <Flex align="center" direction="column" mb={4}>
                  <Box position="relative">
                    <Avatar size="2xl" name={formData.name} bg="teal.500" color="white" />
                    <IconButton 
                      icon={<FiCamera />} 
                      position="absolute" 
                      bottom="0" 
                      right="0" 
                      colorScheme="teal" 
                      borderRadius="full" 
                      aria-label="Upload photo"
                      onClick={() => toast({ title: 'Avatar upload', description: 'Coming soon!', status: 'info' })}
                    />
                  </Box>
                  <Text mt={4} fontWeight="bold" fontSize="lg">{formData.name || 'Your Name'}</Text>
                  <Text color="gray.500" fontSize="sm">{formData.role.replace('_', ' ')}</Text>
                </Flex>

                <Divider />

                <Heading size="sm" mt={4} mb={2}>Personal Information</Heading>
                
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl isRequired>
                    <FormLabel>Full Name</FormLabel>
                    <Input 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Email Address</FormLabel>
                    <Input 
                      type="email"
                      value={formData.email} 
                      onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    />
                  </FormControl>
                </SimpleGrid>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl>
                    <FormLabel>Role</FormLabel>
                    <Input value={formData.role.replace('_', ' ')} isReadOnly bg="gray.50" />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Department</FormLabel>
                    <Input 
                      value={formData.department} 
                      onChange={(e) => setFormData({...formData, department: e.target.value})} 
                      placeholder="e.g. Sales"
                    />
                  </FormControl>
                </SimpleGrid>

                <Divider />

                <Heading size="sm" mt={4} mb={2}>Security</Heading>

                <FormControl>
                  <FormLabel>Update Password</FormLabel>
                  <InputGroup size="md">
                    <Input
                      pr="4.5rem"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter new password to change"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                    />
                    <InputRightElement width="4.5rem">
                      <Button h="1.75rem" size="sm" onClick={() => setShowPassword(!showPassword)} variant="ghost">
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                  <Text fontSize="xs" color="gray.500" mt={1}>Leave blank if you don't want to change your password.</Text>
                </FormControl>

                <Flex justify="flex-end" mt={4}>
                  <Button type="submit" colorScheme="teal" size="lg" leftIcon={<FiSave />} isLoading={isSaving}>
                    Save Profile
                  </Button>
                </Flex>
              </VStack>
            </form>
          </Box>
        )}
      </Box>
    </DashboardLayout>
  );
}
