'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, VStack, HStack, Input, Textarea,
  useToast, Spinner, Select, Avatar, Divider, Icon
} from '@chakra-ui/react';
import { FaWhatsapp } from 'react-icons/fa';
import { FiSend, FiFileText } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';
import { format } from 'date-fns';

export default function WhatsAppPage() {
  const toast = useToast();
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [messages, setMessages] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);

  useEffect(() => {
    fetchLeadsAndTemplates();
  }, []);

  useEffect(() => {
    if (selectedLead) {
      fetchChatHistory(selectedLead._id);
    }
  }, [selectedLead]);

  const fetchLeadsAndTemplates = async () => {
    try {
      setLoading(true);
      const [leadsRes, templatesRes] = await Promise.all([
        api.get('/leads', { params: { limit: 50 } }),
        api.get('/whatsapp/templates')
      ]);
      setLeads(leadsRes.data.data.docs);
      setTemplates(templatesRes.data.data);
      if (leadsRes.data.data.docs.length > 0) {
        setSelectedLead(leadsRes.data.data.docs[0]);
      }
    } catch (err) {
      toast({ title: 'Error fetching data', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async (leadId) => {
    try {
      setLoadingChat(true);
      const res = await api.get(`/whatsapp/${leadId}/history`);
      setMessages(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching chat', description: err.message, status: 'error' });
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedLead) return;
    try {
      const res = await api.post('/whatsapp/message', { leadId: selectedLead._id, content: newMessage });
      setMessages([...messages, res.data.data]);
      setNewMessage('');
    } catch (err) {
      toast({ title: 'Error sending message', description: err.message, status: 'error' });
    }
  };

  const handleTemplateSelect = (e) => {
    const tmplId = e.target.value;
    const tmpl = templates.find(t => t.id === tmplId);
    if (tmpl && selectedLead) {
      const parsedContent = tmpl.content.replace('{{name}}', selectedLead.name);
      setNewMessage(parsedContent);
    }
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto" h="100%">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          WhatsApp Business
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={6}>
          Chat directly with your leads using WhatsApp Business API.
        </Text>

        {loading ? (
          <Flex justify="center" p={10}><Spinner size="xl" color="teal.500" /></Flex>
        ) : (
          <Flex h="calc(100vh - 200px)" bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
            
            {/* Sidebar: Leads List */}
            <Box w="300px" borderRight="1px" borderColor="gray.200" overflowY="auto">
              <Box p={4} borderBottom="1px" borderColor="gray.200" bg="gray.50">
                <Text fontWeight="bold">Recent Chats</Text>
              </Box>
              <VStack align="stretch" spacing={0}>
                {leads.map(lead => (
                  <Box 
                    key={lead._id} 
                    p={4} 
                    cursor="pointer"
                    bg={selectedLead?._id === lead._id ? 'teal.50' : 'white'}
                    _hover={{ bg: 'gray.50' }}
                    onClick={() => setSelectedLead(lead)}
                    borderBottom="1px" borderColor="gray.100"
                  >
                    <Flex align="center">
                      <Avatar size="sm" name={lead.name} bg="teal.500" mr={3} />
                      <Box>
                        <Text fontWeight="600" fontSize="sm">{lead.name}</Text>
                        <Text fontSize="xs" color="gray.500" isTruncated w="200px">{lead.phone || 'No phone number'}</Text>
                      </Box>
                    </Flex>
                  </Box>
                ))}
              </VStack>
            </Box>

            {/* Main Chat Area */}
            <Flex flex="1" direction="column" bg="#e5ddd5">
              {/* Chat Header */}
              {selectedLead && (
                <Flex p={4} bg="white" align="center" borderBottom="1px" borderColor="gray.200">
                  <Avatar size="sm" name={selectedLead.name} bg="teal.500" mr={4} />
                  <Box>
                    <Text fontWeight="bold">{selectedLead.name}</Text>
                    <Text fontSize="xs" color="gray.500">{selectedLead.phone || 'No phone number'}</Text>
                  </Box>
                </Flex>
              )}

              {/* Chat Messages */}
              <Box flex="1" p={6} overflowY="auto">
                {loadingChat ? (
                  <Flex justify="center" mt={10}><Spinner color="teal.500" /></Flex>
                ) : messages.length === 0 ? (
                  <Flex justify="center" mt={10}>
                    <Box bg="white" px={4} py={2} borderRadius="lg" shadow="sm">
                      <Text fontSize="sm" color="gray.500">No previous messages with this lead.</Text>
                    </Box>
                  </Flex>
                ) : (
                  <VStack align="stretch" spacing={3}>
                    {messages.map(msg => {
                      const isOutbound = msg.direction === 'OUTBOUND';
                      return (
                        <Flex key={msg._id} justify={isOutbound ? 'flex-end' : 'flex-start'}>
                          <Box 
                            bg={isOutbound ? '#dcf8c6' : 'white'} 
                            p={3} 
                            borderRadius="lg" 
                            maxW="70%"
                            shadow="sm"
                          >
                            <Text fontSize="sm">{msg.content}</Text>
                            <Flex justify="flex-end" mt={1}>
                              <Text fontSize="2xs" color="gray.500">
                                {format(new Date(msg.createdAt), 'h:mm a')}
                                {isOutbound && ` • ${msg.status}`}
                              </Text>
                            </Flex>
                          </Box>
                        </Flex>
                      )
                    })}
                  </VStack>
                )}
              </Box>

              {/* Chat Input */}
              {selectedLead && (
                <Box p={4} bg="white" borderTop="1px" borderColor="gray.200">
                  <Flex mb={3}>
                    <Select 
                      placeholder="Use a Template..." 
                      size="sm" 
                      w="300px" 
                      onChange={handleTemplateSelect}
                      icon={<FiFileText />}
                    >
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </Select>
                  </Flex>
                  <Flex>
                    <Input 
                      placeholder="Type a message" 
                      size="lg" 
                      mr={3} 
                      borderRadius="full"
                      bg="gray.100"
                      border="none"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button 
                      colorScheme="teal" 
                      size="lg" 
                      borderRadius="full" 
                      w="48px" h="48px" 
                      p={0}
                      onClick={handleSendMessage}
                      isDisabled={!newMessage.trim()}
                    >
                      <Icon as={FiSend} />
                    </Button>
                  </Flex>
                </Box>
              )}
            </Flex>
          </Flex>
        )}
      </Box>
    </DashboardLayout>
  );
}
