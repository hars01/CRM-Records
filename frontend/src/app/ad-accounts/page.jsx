'use client';

import React, { useState, useEffect } from 'react';
import { Box, Text, Flex, Heading, Button, SimpleGrid, Icon, Badge, useToast, Spinner, Input } from '@chakra-ui/react';
import { FiMonitor, FiLink } from 'react-icons/fi';
import { FaFacebook, FaGoogle, FaInstagram, FaLinkedin, FaTiktok } from 'react-icons/fa';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';

export default function AdAccountsPage() {
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/ad-accounts');
      setAccounts(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching ad accounts', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (id, isConnected) => {
    try {
      setActionLoading(id);
      const endpoint = isConnected ? `/lead-sources/${id}/disconnect` : `/lead-sources/${id}/connect`; // Reusing lead-source endpoints since ad accounts are basically lead sources
      await api.post(endpoint);
      toast({
        title: isConnected ? 'Disconnected successfully' : 'Connected successfully',
        status: 'success'
      });
      fetchAccounts();
    } catch (err) {
      toast({ title: 'Error', description: err.message, status: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const getAccountIcon = (name) => {
    if (name.includes('Google')) return <Icon as={FaGoogle} boxSize={8} color="#DB4437" />;
    if (name.includes('Facebook') || name.includes('Meta')) return <Icon as={FaFacebook} boxSize={8} color="#1877F2" />;
    if (name.includes('Instagram')) return <Icon as={FaInstagram} boxSize={8} color="#E1306C" />;
    if (name.includes('LinkedIn')) return <Icon as={FaLinkedin} boxSize={8} color="#0077B5" />;
    if (name.includes('TikTok')) return <Icon as={FaTiktok} boxSize={8} color="#000000" />;
    return <Box w={8} h={8} bg="gray.300" borderRadius="full" />;
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          Ad Accounts
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Connect your ad platforms to automatically pull leads via webhooks and OAuth.
        </Text>

        <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" mb={8}>
          <Heading size="sm" mb={4}>Webhook Integration</Heading>
          <Text fontSize="sm" color="gray.500" mb={4}>
            Use this webhook URL in your ad platforms (e.g. Facebook Lead Ads, TikTok Lead Gen) to instantly receive leads.
          </Text>
          <Flex gap={4}>
            <Input
              value="https://api.groweasy.com/v1/ad-accounts/webhook"
              isReadOnly
              bg="gray.50"
            />
            <Button colorScheme="teal" onClick={() => {
              navigator.clipboard.writeText("https://api.groweasy.com/v1/ad-accounts/webhook");
              toast({ title: 'Copied to clipboard', status: 'success' });
            }}>
              Copy URL
            </Button>
          </Flex>
        </Box>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={10}>
            {accounts.map((acc) => (
              <Box key={acc._id} bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200">
                <Flex justify="space-between" align="flex-start" mb={6}>
                  <Flex align="center">
                    <Box bg="gray.50" p={3} borderRadius="xl" mr={4}>
                      {getAccountIcon(acc.name)}
                    </Box>
                    <Box>
                      <Text fontWeight={700} fontSize="lg">{acc.name}</Text>
                      <Text fontSize="xs" color="gray.500">API/OAuth Integration</Text>
                    </Box>
                  </Flex>
                  <Badge
                    colorScheme={acc.isConnected ? 'green' : 'gray'}
                    borderRadius="full" px={3} py={1} display="flex" alignItems="center"
                  >
                    <Box w="3px" h="3px" bg={acc.isConnected ? 'green.400' : 'gray.400'} borderRadius="full" mr={2} />
                    {acc.isConnected ? 'Connected' : 'Not Connected'}
                  </Badge>
                </Flex>
                <Button
                  w="full"
                  variant={acc.isConnected ? 'solid' : 'outline'}
                  colorScheme={acc.isConnected ? 'red' : 'gray'}
                  borderRadius="lg"
                  onClick={() => handleConnect(acc._id, acc.isConnected)}
                  isLoading={actionLoading === acc._id}
                  leftIcon={!acc.isConnected && <FiLink />}
                >
                  {acc.isConnected ? 'Disconnect' : 'Connect Account'}
                </Button>
              </Box>
            ))}
          </SimpleGrid>
        )}
      </Box>
    </DashboardLayout>
  );
}
