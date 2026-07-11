'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Badge, 
  Input, InputGroup, InputLeftElement, IconButton, Select, useToast, Spinner,
  Menu, MenuButton, MenuList, MenuItem, MenuDivider
} from '@chakra-ui/react';
import { FiSearch, FiRefreshCw, FiMoreHorizontal, FiDownload, FiTrash2, FiUser } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import { format } from 'date-fns';
import api from '@/utils/api.js';
import { useRouter } from 'next/navigation';

export default function ManageLeadsPage() {
  const toast = useToast();
  const router = useRouter();
  
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const fetchLeads = async (pageNum = 1, reset = false) => {
    try {
      setLoading(true);
      const res = await api.get('/leads', {
        params: { page: pageNum, limit: 10, search, status: statusFilter }
      });
      const newLeads = res.data.data.docs;
      
      if (reset) {
        setLeads(newLeads);
      } else {
        setLeads(prev => [...prev, ...newLeads]);
      }
      
      setHasMore(res.data.data.hasNextPage);
      setPage(pageNum);
    } catch (error) {
      toast({ title: 'Error fetching leads', description: error.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads(1, true);
    }, 500); // debounce search
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await api.delete(`/leads/${id}`);
      toast({ title: 'Lead deleted', status: 'success' });
      fetchLeads(1, true);
    } catch (error) {
      toast({ title: 'Error deleting lead', description: error.message, status: 'error' });
    }
  };

  const getStatusColor = (status) => {
    switch (status.toUpperCase()) {
      case 'WON': return 'blue';
      case 'QUALIFIED':
      case 'PROPOSAL': return 'green';
      case 'NEW':
      case 'CONTACTED': return 'gray';
      case 'LOST': return 'red';
      default: return 'gray';
    }
  };

  return (
    <DashboardLayout>
      <Box p={8}>
        <Flex justify="space-between" align="flex-end" mb={8}>
          <Box>
            <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
              Manage Your Leads
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Monitor lead status, assign tasks, and close deals faster.
            </Text>
          </Box>
          <Button leftIcon={<FiDownload />} colorScheme="gray" variant="outline" size="sm">
            Export CSV
          </Button>
        </Flex>

        <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
          <Flex justify="space-between" align="center" p={4} borderBottom="1px" borderColor="gray.100" wrap="wrap" gap={4}>
            <Text fontWeight={700} fontSize="lg">Your Leads</Text>
            <Flex gap={2} flex={1} justify="flex-end">
              <Select 
                size="sm" w="150px" borderRadius="lg" 
                value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="QUALIFIED">Qualified</option>
                <option value="PROPOSAL">Proposal</option>
                <option value="WON">Won</option>
                <option value="LOST">Lost</option>
              </Select>
              <InputGroup size="sm" maxW="300px">
                <InputLeftElement pointerEvents="none">
                  <FiSearch color="gray.300" />
                </InputLeftElement>
                <Input 
                  type="text" 
                  placeholder="Search name, email, phone..." 
                  borderRadius="lg"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </InputGroup>
              <IconButton 
                aria-label="Refresh" icon={<FiRefreshCw />} size="sm" variant="outline" borderRadius="lg" 
                onClick={() => fetchLeads(1, true)}
                isLoading={loading && page === 1}
              />
            </Flex>
          </Flex>

          <Box overflowX="auto">
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={4} fontSize="xs" color="gray.500">LEAD NAME</Th>
                  <Th py={4} fontSize="xs" color="gray.500">EMAIL</Th>
                  <Th py={4} fontSize="xs" color="gray.500">CONTACT</Th>
                  <Th py={4} fontSize="xs" color="gray.500">DATE CREATED</Th>
                  <Th py={4} fontSize="xs" color="gray.500">STATUS</Th>
                  <Th py={4} fontSize="xs" color="gray.500">ACTIONS</Th>
                </Tr>
              </Thead>
              <Tbody>
                {leads.length === 0 && !loading && (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10} color="gray.500">
                      No leads found.
                    </Td>
                  </Tr>
                )}
                {leads.map((lead) => (
                  <Tr key={lead._id} _hover={{ bg: 'gray.50' }}>
                    <Td py={4} fontWeight={600} color="gray.800">{lead.name}</Td>
                    <Td py={4} color="gray.600">{lead.email || '—'}</Td>
                    <Td py={4} color="gray.600">{lead.phone || '—'}</Td>
                    <Td py={4} color="gray.600" fontSize="sm">
                      {format(new Date(lead.createdAt), 'MMM d, yyyy')}
                    </Td>
                    <Td py={4}>
                      <Badge 
                        colorScheme={getStatusColor(lead.status)} 
                        variant="subtle" px={3} py={1} borderRadius="full"
                      >
                        {lead.status}
                      </Badge>
                    </Td>
                    <Td py={4}>
                      <Menu>
                        <MenuButton as={Button} size="xs" variant="ghost" rightIcon={<FiMoreHorizontal />} color="gray.500">
                          More
                        </MenuButton>
                        <MenuList minW="150px">
                          <MenuItem icon={<FiSearch />} onClick={() => router.push(`/manage-leads/${lead._id}`)}>
                            View Details
                          </MenuItem>
                          <MenuDivider />
                          <MenuItem icon={<FiTrash2 />} color="red.500" onClick={() => handleDelete(lead._id)}>
                            Delete Lead
                          </MenuItem>
                        </MenuList>
                      </Menu>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
          
          {loading && page > 1 && (
            <Flex justify="center" p={4} borderTop="1px" borderColor="gray.100">
              <Spinner size="sm" color="teal.500" />
            </Flex>
          )}

          {hasMore && !loading && (
            <Flex justify="center" p={4} borderTop="1px" borderColor="gray.100">
              <Button 
                variant="outline" colorScheme="teal" borderRadius="full" px={8} size="sm"
                onClick={() => fetchLeads(page + 1)}
              >
                Load more
              </Button>
            </Flex>
          )}
        </Box>
      </Box>
    </DashboardLayout>
  );
}
