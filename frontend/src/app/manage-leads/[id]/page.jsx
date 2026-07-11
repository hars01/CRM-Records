'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, Badge, VStack, HStack, Divider,
  Tabs, TabList, TabPanels, Tab, TabPanel, Textarea, useToast, Spinner,
  Icon, Select, FormControl, FormLabel, SimpleGrid, Input
} from '@chakra-ui/react';
import { FiArrowLeft, FiActivity, FiMessageSquare, FiPhone, FiMail, FiEdit2 } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import api from '@/utils/api.js';

export default function LeadDetailsPage({ params }) {
  const router = useRouter();
  const toast = useToast();
  const leadId = params.id;
  
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteContent, setNoteContent] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchLeadAndActivities();
  }, [leadId]);

  const fetchLeadAndActivities = async () => {
    try {
      setLoading(true);
      const [leadRes, actRes] = await Promise.all([
        api.get(`/leads/${leadId}`),
        api.get(`/activities?leadId=${leadId}`) // Wait, I made it /activities and we need to pass leadId. But my controller uses req.params.leadId if mergeParams. Let me fix the backend or use query param. 
        // Let's use query param in backend if possible, or I'll just change backend to accept it.
      ]);
      setLead(leadRes.data.data);
      // Wait, backend activityController getLeadActivities uses `req.params.leadId`. 
      // I registered `/api/v1/activities` directly. I should update backend to accept query OR change route to `/api/v1/leads/:leadId/activities`.
      // For now, I'll update backend to use `req.query.leadId` below.
    } catch (err) {
      toast({ title: 'Error fetching lead', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (status) => {
    try {
      setIsUpdating(true);
      const res = await api.put(`/leads/${leadId}`, { status });
      setLead(res.data.data);
      
      // Also add activity
      await api.post('/activities', {
        leadId,
        userId: '000000000000000000000000', // Dummy User ID
        type: 'STATUS_CHANGE',
        description: `Status changed to ${status}`
      });
      
      toast({ title: 'Status updated', status: 'success' });
      fetchLeadAndActivities();
    } catch (err) {
      toast({ title: 'Error', description: err.message, status: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const addNote = async () => {
    if (!noteContent.trim()) return;
    try {
      setIsUpdating(true);
      await api.post('/activities', {
        leadId,
        userId: '000000000000000000000000', // Dummy user ID
        type: 'NOTE',
        description: noteContent
      });
      setNoteContent('');
      toast({ title: 'Note added', status: 'success' });
      fetchLeadAndActivities(); // refresh activities
    } catch (err) {
      toast({ title: 'Error adding note', description: err.message, status: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Flex justify="center" align="center" h="100%">
          <Spinner size="xl" color="teal.500" />
        </Flex>
      </DashboardLayout>
    );
  }

  if (!lead) return null;

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Button 
          leftIcon={<FiArrowLeft />} variant="link" color="gray.500" mb={6}
          onClick={() => router.push('/manage-leads')}
        >
          Back to Leads
        </Button>

        <Flex gap={6} direction={{ base: 'column', lg: 'row' }}>
          {/* Left Column: Lead Info */}
          <Box flex="1">
            <Box bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" mb={6}>
              <Flex justify="space-between" align="center" mb={4}>
                <Heading size="md">{lead.name}</Heading>
                <Badge colorScheme="teal" borderRadius="full" px={3} py={1}>{lead.status}</Badge>
              </Flex>
              <Text color="gray.500" fontSize="sm" mb={6}>Created on {format(new Date(lead.createdAt), 'MMM d, yyyy')}</Text>

              <SimpleGrid columns={1} spacing={4}>
                <Box>
                  <Text fontSize="xs" color="gray.500" fontWeight="bold" textTransform="uppercase">Email</Text>
                  <Text>{lead.email || '—'}</Text>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.500" fontWeight="bold" textTransform="uppercase">Phone</Text>
                  <Text>{lead.phone || '—'}</Text>
                </Box>
              </SimpleGrid>

              <Divider my={6} />
              
              <FormControl>
                <FormLabel fontSize="xs" color="gray.500" fontWeight="bold" textTransform="uppercase">Change Status</FormLabel>
                <Select 
                  value={lead.status} 
                  onChange={(e) => updateLeadStatus(e.target.value)}
                  isDisabled={isUpdating}
                >
                  <option value="NEW">New</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="QUALIFIED">Qualified</option>
                  <option value="PROPOSAL">Proposal</option>
                  <option value="WON">Won</option>
                  <option value="LOST">Lost</option>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Right Column: Timeline/Activities */}
          <Box flex="2">
            <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
              <Tabs colorScheme="teal">
                <TabList px={4} pt={2} borderBottom="1px" borderColor="gray.100">
                  <Tab fontWeight="600"><Icon as={FiActivity} mr={2}/> Activity</Tab>
                  <Tab fontWeight="600"><Icon as={FiMessageSquare} mr={2}/> Notes</Tab>
                </TabList>
                <TabPanels>
                  <TabPanel p={6}>
                    <VStack align="stretch" spacing={6}>
                      {activities.length === 0 ? (
                        <Text color="gray.500" textAlign="center" py={4}>No activity recorded yet.</Text>
                      ) : (
                        activities.map((act) => (
                          <Flex key={act._id} gap={4}>
                            <Box mt={1} p={2} bg="gray.100" borderRadius="full" h="fit-content">
                              <Icon as={act.type === 'NOTE' ? FiEdit2 : FiActivity} color="gray.600" />
                            </Box>
                            <Box flex="1">
                              <Flex justify="space-between" mb={1}>
                                <Text fontWeight="600" fontSize="sm">{act.type}</Text>
                                <Text fontSize="xs" color="gray.400">{format(new Date(act.createdAt), 'MMM d, h:mm a')}</Text>
                              </Flex>
                              <Text color="gray.600" fontSize="sm">{act.description}</Text>
                            </Box>
                          </Flex>
                        ))
                      )}
                    </VStack>
                  </TabPanel>
                  <TabPanel p={6}>
                    <FormControl mb={4}>
                      <Textarea 
                        placeholder="Type your note here..." 
                        rows={4} 
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                      />
                    </FormControl>
                    <Flex justify="flex-end">
                      <Button colorScheme="teal" onClick={addNote} isLoading={isUpdating}>Save Note</Button>
                    </Flex>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </Box>
          </Box>
        </Flex>
      </Box>
    </DashboardLayout>
  );
}
