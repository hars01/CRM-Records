'use client';

import { Box, Flex, VStack, Icon, Text, Avatar, Divider, useColorModeValue, Button, Spinner } from '@chakra-ui/react';
import { FiHome, FiTrendingUp, FiDatabase, FiMessageSquare, FiUsers, FiShare2, FiMonitor, FiPhoneCall, FiList, FiSettings, FiBriefcase, FiLogOut, FiCalendar, FiCheckSquare } from 'react-icons/fi';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';

const MAIN_ITEMS = [
  { name: 'Dashboard', icon: FiHome, path: '/' },
  { name: 'My Leads', icon: FiDatabase, path: '/manage-leads', roles: ['SALES_EXECUTIVE'] },
  { name: 'Generate Leads', icon: FiTrendingUp, path: '/generate-leads', roles: ['OWNER'] },
  { name: 'Manage Leads', icon: FiDatabase, path: '/manage-leads', roles: ['OWNER', 'MANAGER'] },
  { name: 'Engage Leads', icon: FiMessageSquare, path: '/engage-leads', roles: ['OWNER', 'MANAGER', 'SALES_EXECUTIVE'] },
  { name: 'Assigned Customers', icon: FiUsers, path: '/manage-leads', roles: ['SUPPORT'] }, // Assuming Manage leads handles this
];

const CONTROL_CENTER_ITEMS = [
  { name: 'Team Members', icon: FiUsers, path: '/team-members', roles: ['OWNER', 'MANAGER'] },
  { name: 'Lead Sources', icon: FiShare2, path: '/lead-sources', roles: ['OWNER'] },
  { name: 'Ad Accounts', icon: FiMonitor, path: '/ad-accounts', roles: ['OWNER'] },
  { name: 'WhatsApp Account', icon: FiMessageSquare, path: '/whatsapp', roles: ['OWNER'] },
  { name: 'Tele Calling', icon: FiPhoneCall, path: '/tele-calling', roles: ['OWNER', 'MANAGER', 'SALES_EXECUTIVE', 'SUPPORT'] },
  { name: 'CRM Fields', icon: FiList, path: '/crm-fields', roles: ['OWNER'] },
  { name: 'Meetings', icon: FiCalendar, path: '/meetings', roles: ['OWNER', 'MANAGER', 'SALES_EXECUTIVE', 'SUPPORT'] },
  { name: 'Tasks', icon: FiCheckSquare, path: '/tasks', roles: ['SALES_EXECUTIVE', 'SUPPORT'] },
  { name: 'Reports', icon: FiTrendingUp, path: '/reports', roles: ['OWNER', 'MANAGER'] },
  { name: 'Settings', icon: FiSettings, path: '/api-center', roles: ['OWNER'] },
];

export function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeBg = useColorModeValue('teal.50', 'teal.900');
  const activeColor = useColorModeValue('teal.600', 'teal.200');
  const textColor = useColorModeValue('gray.600', 'gray.300');

  if (!mounted || loading) {
    return <Flex h="100vh" align="center" justify="center"><Spinner /></Flex>;
  }

  if (!user) {
    return null; // Handled by AuthContext redirect
  }

  const filterItems = (items) => {
    return items.filter(item => !item.roles || item.roles.includes(user.role));
  };

  const renderItem = (item) => {
    const isActive = pathname === item.path;
    return (
      <Flex
        key={item.name}
        align="center"
        p={3}
        mx={3}
        borderRadius="xl"
        cursor="pointer"
        bg={isActive ? activeBg : 'transparent'}
        color={isActive ? activeColor : textColor}
        _hover={{ bg: isActive ? activeBg : 'gray.50' }}
        onClick={() => router.push(item.path)}
        transition="all 0.2s"
      >
        <Icon as={item.icon} mr={3} boxSize={5} />
        <Text fontSize="sm" fontWeight={isActive ? 600 : 500}>
          {item.name}
        </Text>
      </Flex>
    );
  };

  return (
    <Flex h="100vh" bg="gray.50">
      <Box w="260px" bg="white" borderRight="1px" borderColor="gray.200" overflowY="auto" py={5} display="flex" flexDir="column">
        <Flex align="center" px={6} mb={8}>
          <Icon as={FiTrendingUp} boxSize={6} color="black" mr={2} />
          <Text fontSize="xl" fontWeight={800} color="black">GrowEasy</Text>
        </Flex>

        <Box px={4} mb={6}>
          <Flex align="center" justify="space-between" bg="gray.50" p={2} borderRadius="xl" border="1px" borderColor="gray.100">
            <Flex align="center">
              <Avatar size="sm" bg="teal.500" name={user.name} mr={3} />
              <Box>
                <Text fontSize="sm" fontWeight={700} isTruncated maxW="100px">{user.name}</Text>
                <Text fontSize="xs" color="gray.500">{user.role}</Text>
              </Box>
            </Flex>
            <Icon as={FiLogOut} cursor="pointer" onClick={logout} color="gray.500" _hover={{ color: 'red.500' }} />
          </Flex>
        </Box>

        <VStack align="stretch" spacing={1} flex={1}>
          <Text px={6} py={2} fontSize="xs" fontWeight={700} color="gray.400" mt={2}>
            MAIN
          </Text>
          {filterItems(MAIN_ITEMS).map(renderItem)}

          <Text px={6} py={2} fontSize="xs" fontWeight={700} color="gray.400" mt={4}>
            CONTROL CENTER
          </Text>
          {filterItems(CONTROL_CENTER_ITEMS).map(renderItem)}
          
          {user.role === 'OWNER' && (
            <>
              <Divider my={4} />
              {renderItem({ name: 'Business Center', icon: FiBriefcase, path: '/business-center' })}
            </>
          )}
        </VStack>
      </Box>

      <Box flex={1} overflowY="auto" bg="gray.50">
        {children}
      </Box>
    </Flex>
  );
}
