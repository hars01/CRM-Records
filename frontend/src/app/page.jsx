'use client';

import React from 'react';
import { Box, Flex, Heading, Text, SimpleGrid, Icon, VStack, Spinner } from '@chakra-ui/react';
import { FiUsers, FiTrendingUp, FiActivity, FiPhoneCall } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  if (!user) return <Flex h="100vh" align="center" justify="center"><Spinner /></Flex>;

  let stats = [];
  if (user.role === 'OWNER') {
    stats = [
      { label: 'Total Leads', value: '1,245', icon: FiUsers, color: 'blue.500' },
      { label: 'Revenue', value: '$45,000', icon: FiTrendingUp, color: 'green.500' },
      { label: 'Conversion Rate', value: '12.4%', icon: FiActivity, color: 'purple.500' },
      { label: 'Meetings', value: '14', icon: FiPhoneCall, color: 'orange.500' },
    ];
  } else if (user.role === 'MANAGER') {
     stats = [
      { label: 'Assigned Leads', value: '340', icon: FiUsers, color: 'blue.500' },
      { label: 'Pending Tasks', value: '12', icon: FiActivity, color: 'purple.500' },
      { label: 'Today\'s Calls', value: '45', icon: FiPhoneCall, color: 'orange.500' },
      { label: 'Meetings', value: '8', icon: FiPhoneCall, color: 'green.500' },
    ];
  } else if (user.role === 'SALES_EXECUTIVE') {
     stats = [
      { label: 'My Leads', value: '85', icon: FiUsers, color: 'blue.500' },
      { label: 'Today\'s Calls', value: '25', icon: FiPhoneCall, color: 'orange.500' },
      { label: 'My Tasks', value: '5', icon: FiActivity, color: 'purple.500' },
      { label: 'Target Progress', value: '70%', icon: FiTrendingUp, color: 'green.500' },
    ];
  } else if (user.role === 'SUPPORT') {
     stats = [
      { label: 'Assigned Tickets', value: '15', icon: FiUsers, color: 'blue.500' },
      { label: 'Calls', value: '12', icon: FiPhoneCall, color: 'orange.500' },
      { label: 'Tasks', value: '4', icon: FiActivity, color: 'purple.500' },
      { label: 'Meetings', value: '2', icon: FiPhoneCall, color: 'green.500' },
    ];
  }

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          Dashboard
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Welcome to GrowEasy CRM! Get a quick overview of your business performance.
        </Text>

        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
          {stats.map((stat, i) => (
            <Box key={i} bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200">
              <Flex justify="space-between" align="flex-start">
                <Box>
                  <Text color="gray.500" fontSize="sm" fontWeight="bold">{stat.label}</Text>
                  <Heading size="lg" mt={2}>{stat.value}</Heading>
                </Box>
                <Box p={3} bg="gray.50" borderRadius="xl">
                  <Icon as={stat.icon} boxSize={6} color={stat.color} />
                </Box>
              </Flex>
            </Box>
          ))}
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
          <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" h="300px">
            <Heading size="md" mb={4}>Lead Pipeline Overview</Heading>
            <Flex justify="center" align="center" h="200px" bg="gray.50" borderRadius="lg" border="1px dashed" borderColor="gray.300">
              <Text color="gray.500">Pipeline Chart Placeholder</Text>
            </Flex>
          </Box>
          
          <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" h="300px">
            <Heading size="md" mb={4}>Recent Activity</Heading>
            <VStack align="stretch" spacing={4} overflowY="auto" h="200px">
              {[1, 2, 3, 4].map(i => (
                <Flex key={i} align="center">
                  <Box w={2} h={2} borderRadius="full" bg="teal.400" mr={3} />
                  <Box>
                    <Text fontSize="sm" fontWeight="bold">New lead assigned</Text>
                    <Text fontSize="xs" color="gray.500">2 hours ago</Text>
                  </Box>
                </Flex>
              ))}
            </VStack>
          </Box>
        </SimpleGrid>
      </Box>
    </DashboardLayout>
  );
}
