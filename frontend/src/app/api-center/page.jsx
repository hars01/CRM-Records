'use client';

import React, { useState, useEffect } from 'react';
import {
  Box, Text, Flex, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Badge,
  IconButton, useToast, Spinner, Input, InputGroup, InputRightElement
} from '@chakra-ui/react';
import { FiPlus, FiTrash2, FiCopy, FiKey } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';
import { format } from 'date-fns';

export default function APICenterPage() {
  const toast = useToast();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // State to hold a newly generated key so user can copy it once
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState(null);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api-keys');
      setKeys(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching API keys', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!newKeyName.trim()) {
      toast({ title: 'Name required', status: 'warning' });
      return;
    }

    try {
      setIsGenerating(true);
      const res = await api.post('/api-keys', { name: newKeyName });
      setNewlyGeneratedKey(res.data.data.key);
      setNewKeyName('');
      toast({ title: 'API Key generated', status: 'success' });
      fetchKeys();
    } catch (err) {
      toast({ title: 'Error generating key', description: err.message, status: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to revoke this API Key? Any integrations using it will break.')) return;
    try {
      await api.delete(`/api-keys/${id}`);
      toast({ title: 'API Key revoked', status: 'success' });
      fetchKeys();
    } catch (err) {
      toast({ title: 'Error revoking key', description: err.message, status: 'error' });
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard', status: 'success', duration: 2000 });
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          API Center
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Generate and manage API keys for external integrations and webhooks.
        </Text>

        {newlyGeneratedKey && (
          <Box bg="green.50" p={6} borderRadius="xl" border="1px" borderColor="green.200" mb={8}>
            <Heading size="sm" color="green.800" mb={2}>New API Key Generated!</Heading>
            <Text fontSize="sm" color="green.700" mb={4}>
              Please copy this key and store it securely. For your protection, you will not be able to view it again.
            </Text>
            <Flex>
              <Input value={newlyGeneratedKey} isReadOnly bg="white" borderColor="green.300" mr={4} />
              <Button colorScheme="green" onClick={() => handleCopy(newlyGeneratedKey)} leftIcon={<FiCopy />}>
                Copy Key
              </Button>
            </Flex>
          </Box>
        )}

        <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden" mb={8}>
          <Flex justify="space-between" align="center" p={6} borderBottom="1px" borderColor="gray.100" wrap="wrap" gap={4}>
            <Text fontWeight="bold">Active API Keys</Text>
            <Flex gap={2}>
              <Input
                placeholder="Key Name (e.g. Zapier)"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
              />
              <Button colorScheme="teal" onClick={handleGenerate} isLoading={isGenerating} leftIcon={<FiPlus />}>
                Generate Key
              </Button>
            </Flex>
          </Flex>

          {loading ? (
            <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={4}>NAME</Th>
                  <Th py={4}>API KEY</Th>
                  <Th py={4}>CREATED</Th>
                  <Th py={4}>LAST USED</Th>
                  <Th py={4}>STATUS</Th>
                  <Th py={4}>ACTIONS</Th>
                </Tr>
              </Thead>
              <Tbody>
                {keys.length === 0 ? (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10} color="gray.500">No API keys generated yet.</Td>
                  </Tr>
                ) : (
                  keys.map(key => (
                    <Tr key={key._id} _hover={{ bg: 'gray.50' }}>
                      <Td py={4} fontWeight="bold" color="gray.600">
                        <Flex align="center">
                          {/* <Icon as={FiKey} mr={3} color="gray.400" /> */}
                          {key.name}
                        </Flex>
                      </Td>
                      <Td py={4} fontFamily="monospace">{key.key}</Td>
                      <Td py={4} color="gray.600">{format(new Date(key.createdAt), 'MMM d, yyyy')}</Td>
                      <Td py={4} color="gray.600">{key.lastUsedAt ? format(new Date(key.lastUsedAt), 'MMM d, yyyy') : 'Never'}</Td>
                      <Td py={4}>
                        <Badge colorScheme={key.isActive ? 'green' : 'red'}>{key.isActive ? 'Active' : 'Revoked'}</Badge>
                      </Td>
                      <Td py={4}>
                        <IconButton aria-label="Revoke" icon={<FiTrash2 />} size="sm" variant="ghost" colorScheme="red" onClick={() => handleDelete(key._id)} />
                      </Td>
                    </Tr>
                  ))
                )}
              </Tbody>
            </Table>
          )}
        </Box>

        <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200">
          <Heading size="sm" mb={4}>REST API Documentation</Heading>
          <Text fontSize="sm" color="gray.500" mb={4}>
            Read our comprehensive API documentation to learn how to integrate GrowEasy CRM with your existing tools.
          </Text>
          <Button variant="outline" colorScheme="teal" onClick={() => window.open('https://docs.groweasy.com/api', '_blank')}>
            View Documentation
          </Button>
        </Box>
      </Box>
    </DashboardLayout>
  );
}
