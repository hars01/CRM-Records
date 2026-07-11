'use client';

import React, { useState, useEffect } from 'react';
import { Box, Text, Flex, Heading, Button, SimpleGrid, Icon, Badge, useToast, Spinner } from '@chakra-ui/react';
import { FiArrowUpRight, FiUpload } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook, FaWhatsapp } from 'react-icons/fa';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import { ImportCsvModal } from '@/components/ImportCsvModal.jsx';
import { useCsv } from '@/context/CsvContext.jsx';
import { useRouter } from 'next/navigation';
import api from '@/utils/api.js';

export default function LeadSourcesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { parsedRecords } = useCsv();
  const router = useRouter();
  const toast = useToast();
  
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // id of source being connected/disconnected

  // If import finished successfully, redirect to Manage Leads
  useEffect(() => {
    if (parsedRecords && parsedRecords.length > 0) {
      router.push('/manage-leads');
    }
  }, [parsedRecords, router]);

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const res = await api.get('/lead-sources');
      setSources(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching sources', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (id, isConnected) => {
    try {
      setActionLoading(id);
      const endpoint = isConnected ? `/lead-sources/${id}/disconnect` : `/lead-sources/${id}/connect`;
      await api.post(endpoint);
      toast({ 
        title: isConnected ? 'Disconnected successfully' : 'Connected successfully', 
        status: 'success' 
      });
      fetchSources();
    } catch (err) {
      toast({ title: 'Error', description: err.message, status: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const getSourceIcon = (name) => {
    if (name.includes('Google')) return <Icon as={FcGoogle} boxSize={8} />;
    if (name.includes('Facebook')) return <Icon as={FaFacebook} boxSize={8} color="#1877F2" />;
    if (name.includes('WhatsApp')) return <Icon as={FaWhatsapp} boxSize={8} color="#25D366" />;
    return <Box w={8} h={8} bg="gray.300" borderRadius="full" />;
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          Lead Sources
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Connect, manage, and control all your lead channels from one dashboard.
        </Text>

        <Flex gap={4} mb={10} direction={{ base: 'column', md: 'row' }}>
          <Box 
            flex={1} 
            bg="teal.50" 
            border="1px dashed" 
            borderColor="teal.200" 
            borderRadius="xl" 
            p={6}
            cursor="pointer"
            onClick={() => setIsModalOpen(true)}
            _hover={{ bg: 'teal.100' }}
          >
            <Flex align="center">
              <Box bg="white" p={3} borderRadius="full" mr={4} boxShadow="sm">
                <Icon as={FiUpload} color="teal.500" boxSize={5} />
              </Box>
              <Box>
                <Text fontWeight={700} fontSize="md" color="gray.800">Import Leads via CSV</Text>
                <Text fontSize="sm" color="gray.500">Bulk upload your offline leads</Text>
              </Box>
            </Flex>
          </Box>
          
          <Box flex={1} bg="white" border="1px" borderColor="gray.200" borderRadius="xl" p={6} cursor="pointer" onClick={() => router.push('/generate-leads')}>
            <Flex align="center">
              <Box bg="gray.50" p={3} borderRadius="full" mr={4}>
                <Icon as={FiArrowUpRight} color="gray.500" boxSize={5} />
              </Box>
              <Box>
                <Text fontWeight={700} fontSize="md" color="gray.800">Add Single Lead</Text>
                <Text fontSize="sm" color="gray.500">Manually add a new lead</Text>
              </Box>
            </Flex>
          </Box>
        </Flex>

        <Heading size="md" fontWeight={700} color="gray.800" mb={6}>
          Active Lead Sources
        </Heading>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {sources.map((source) => (
              <Box key={source._id} bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200">
                <Flex justify="space-between" align="flex-start" mb={6}>
                  <Flex align="center">
                    <Box bg="gray.50" p={3} borderRadius="xl" mr={4}>
                      {getSourceIcon(source.name)}
                    </Box>
                    <Box>
                      <Text fontWeight={700} fontSize="lg">{source.name}</Text>
                      <Text fontSize="xs" color="gray.500">Leads: {source.stats?.leadCount || 0}</Text>
                    </Box>
                  </Flex>
                  <Badge 
                    colorScheme={source.isConnected ? 'green' : 'gray'} 
                    borderRadius="full" px={3} py={1} display="flex" alignItems="center"
                  >
                    <Box w="6px" h="6px" bg={source.isConnected ? 'green.400' : 'gray.400'} borderRadius="full" mr={2} />
                    {source.isConnected ? 'Connected' : 'Not Connected'}
                  </Badge>
                </Flex>
                <Button 
                  w="full" 
                  variant={source.isConnected ? 'solid' : 'outline'} 
                  colorScheme={source.isConnected ? 'red' : 'gray'} 
                  borderRadius="lg"
                  onClick={() => handleConnect(source._id, source.isConnected)}
                  isLoading={actionLoading === source._id}
                >
                  {source.isConnected ? 'Disconnect' : 'Connect'}
                </Button>
              </Box>
            ))}
          </SimpleGrid>
        )}
      </Box>

      <ImportCsvModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </DashboardLayout>
  );
}
