'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, VStack, Select, 
  Tabs, TabList, TabPanels, Tab, TabPanel, Input, Textarea, useToast, Spinner
} from '@chakra-ui/react';
import { FiMail, FiMessageCircle, FiPhone, FiCheckSquare } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';

export default function EngageLeadsPage() {
  const toast = useToast();
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [emailSubject, setEmailSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await api.get('/leads', { params: { limit: 50 } });
      setLeads(res.data.data.docs);
      if (res.data.data.docs.length > 0) {
        setSelectedLead(res.data.data.docs[0]._id);
      }
    } catch (err) {
      toast({ title: 'Error fetching leads', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!emailSubject || !messageBody) return;
    try {
      setIsSending(true);
      await api.post('/engage/email', { leadId: selectedLead, subject: emailSubject, body: messageBody });
      toast({ title: 'Email sent successfully', status: 'success' });
      setEmailSubject('');
      setMessageBody('');
    } catch (err) {
      toast({ title: 'Failed to send', description: err.message, status: 'error' });
    } finally {
      setIsSending(false);
    }
  };

  const handleSendWhatsApp = async () => {
    if (!messageBody) return;
    try {
      setIsSending(true);
      await api.post('/engage/whatsapp', { leadId: selectedLead, message: messageBody });
      toast({ title: 'WhatsApp sent successfully', status: 'success' });
      setMessageBody('');
    } catch (err) {
      toast({ title: 'Failed to send', description: err.message, status: 'error' });
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateTask = async () => {
    if (!taskTitle || !taskDate) return;
    try {
      setIsSending(true);
      await api.post('/tasks', { 
        title: taskTitle, 
        dueDate: taskDate, 
        leadId: selectedLead,
        assignedTo: '000000000000000000000000'
      });
      toast({ title: 'Task created', status: 'success' });
      setTaskTitle('');
      setTaskDate('');
    } catch (err) {
      toast({ title: 'Failed to create task', description: err.message, status: 'error' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          Engage Leads
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Communicate with your leads via Email, WhatsApp, or SMS, and schedule follow-ups.
        </Text>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <Flex gap={6} direction={{ base: 'column', md: 'row' }}>
            {/* Left: Lead Selector */}
            <Box w={{ base: '100%', md: '300px' }}>
              <Box bg="white" p={4} borderRadius="xl" border="1px" borderColor="gray.200">
                <Text fontWeight="bold" mb={4}>Select Lead to Engage</Text>
                <Select 
                  value={selectedLead || ''} 
                  onChange={(e) => setSelectedLead(e.target.value)}
                  size="md"
                >
                  {leads.map(lead => (
                    <option key={lead._id} value={lead._id}>{lead.name} ({lead.status})</option>
                  ))}
                </Select>

                {selectedLead && (
                  <Box mt={6} p={4} bg="gray.50" borderRadius="lg">
                    {(() => {
                      const l = leads.find(l => l._id === selectedLead);
                      if (!l) return null;
                      return (
                        <>
                          <Text fontWeight="bold">{l.name}</Text>
                          <Text fontSize="sm" color="gray.500">{l.email || 'No email'}</Text>
                          <Text fontSize="sm" color="gray.500">{l.phone || 'No phone'}</Text>
                        </>
                      );
                    })()}
                  </Box>
                )}
              </Box>
            </Box>

            {/* Right: Communication Tabs */}
            <Box flex="1">
              <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden" opacity={!selectedLead ? 0.5 : 1} pointerEvents={!selectedLead ? 'none' : 'auto'}>
                <Tabs colorScheme="teal" isFitted>
                  <TabList bg="gray.50">
                    <Tab><FiMail style={{ marginRight: '8px' }} /> Email</Tab>
                    <Tab><FiMessageCircle style={{ marginRight: '8px' }} /> WhatsApp</Tab>
                    <Tab><FiCheckSquare style={{ marginRight: '8px' }} /> Task</Tab>
                  </TabList>

                  <TabPanels>
                    {/* Email */}
                    <TabPanel p={6}>
                      <VStack spacing={4} align="stretch">
                        <Input 
                          placeholder="Subject" 
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                        />
                        <Textarea 
                          placeholder="Write your email here..." 
                          rows={6}
                          value={messageBody}
                          onChange={(e) => setMessageBody(e.target.value)}
                        />
                        <Flex justify="flex-end">
                          <Button colorScheme="teal" onClick={handleSendEmail} isLoading={isSending}>Send Email</Button>
                        </Flex>
                      </VStack>
                    </TabPanel>

                    {/* WhatsApp */}
                    <TabPanel p={6}>
                      <VStack spacing={4} align="stretch">
                        <Textarea 
                          placeholder="Type your WhatsApp message..." 
                          rows={6}
                          value={messageBody}
                          onChange={(e) => setMessageBody(e.target.value)}
                        />
                        <Flex justify="flex-end">
                          <Button colorScheme="whatsapp" onClick={handleSendWhatsApp} isLoading={isSending}>Send WhatsApp</Button>
                        </Flex>
                      </VStack>
                    </TabPanel>

                    {/* Task */}
                    <TabPanel p={6}>
                      <VStack spacing={4} align="stretch">
                        <Input 
                          placeholder="Task Title (e.g., Follow up call)" 
                          value={taskTitle}
                          onChange={(e) => setTaskTitle(e.target.value)}
                        />
                        <Input 
                          type="datetime-local" 
                          value={taskDate}
                          onChange={(e) => setTaskDate(e.target.value)}
                        />
                        <Flex justify="flex-end">
                          <Button colorScheme="teal" onClick={handleCreateTask} isLoading={isSending}>Schedule Task</Button>
                        </Flex>
                      </VStack>
                    </TabPanel>
                  </TabPanels>
                </Tabs>
              </Box>
            </Box>
          </Flex>
        )}
      </Box>
    </DashboardLayout>
  );
}
