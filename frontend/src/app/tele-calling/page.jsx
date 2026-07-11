'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Flex, Heading, Button, SimpleGrid, Icon, Badge, useToast, Spinner, Input, VStack, HStack, Divider, Tabs, TabList, TabPanels, Tab, TabPanel, Textarea, IconButton
} from '@chakra-ui/react';
import { FiPhone, FiPhoneIncoming, FiPhoneOutgoing, FiPhoneMissed, FiMic, FiDelete, FiPlay } from 'react-icons/fi';
import { DashboardLayout } from '@/components/DashboardLayout.jsx';
import api from '@/utils/api.js';
import { format } from 'date-fns';

export default function TeleCallingPage() {
  const toast = useToast();
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [dialNumber, setDialNumber] = useState('');
  const [activeCall, setActiveCall] = useState(null); // { number, startTime, duration }
  const [callNotes, setCallNotes] = useState('');

  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    try {
      setLoading(true);
      const res = await api.get('/calls');
      setCalls(res.data.data);
    } catch (err) {
      toast({ title: 'Error fetching calls', description: err.message, status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDialClick = (digit) => {
    setDialNumber(prev => prev + digit);
  };

  const handleBackspace = () => {
    setDialNumber(prev => prev.slice(0, -1));
  };

  const startCall = () => {
    if (!dialNumber) return;
    setActiveCall({ number: dialNumber, startTime: Date.now(), duration: 0 });
    
    // Simulate call duration ticking
    window.callTimer = setInterval(() => {
      setActiveCall(prev => prev ? { ...prev, duration: prev.duration + 1 } : null);
    }, 1000);
  };

  const endCall = async () => {
    if (!activeCall) return;
    clearInterval(window.callTimer);
    
    try {
      await api.post('/calls', {
        leadId: '000000000000000000000000', // Mock lead ID for dialer
        direction: 'OUTGOING',
        duration: activeCall.duration,
        notes: callNotes
      });
      toast({ title: 'Call logged successfully', status: 'success' });
      fetchCalls();
    } catch (err) {
      toast({ title: 'Failed to log call', description: err.message, status: 'error' });
    }
    
    setActiveCall(null);
    setDialNumber('');
    setCallNotes('');
  };

  const getCallIcon = (direction) => {
    switch (direction) {
      case 'INCOMING': return <Icon as={FiPhoneIncoming} color="blue.500" />;
      case 'OUTGOING': return <Icon as={FiPhoneOutgoing} color="green.500" />;
      case 'MISSED': return <Icon as={FiPhoneMissed} color="red.500" />;
      default: return <Icon as={FiPhone} color="gray.500" />;
    }
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <DashboardLayout>
      <Box p={8} maxW="container.xl" mx="auto">
        <Heading size="lg" fontWeight={800} color="gray.800" mb={2}>
          Tele Calling
        </Heading>
        <Text color="gray.500" fontSize="sm" mb={8}>
          Make calls directly from the CRM, record conversations, and log notes.
        </Text>

        <Flex gap={8} direction={{ base: 'column', lg: 'row' }}>
          
          {/* Dialer */}
          <Box w={{ base: '100%', lg: '350px' }} bg="white" p={6} borderRadius="xl" border="1px" borderColor="gray.200" shadow="sm">
            {activeCall ? (
              <VStack spacing={6}>
                <Box p={4} bg="gray.50" borderRadius="xl" w="100%" textAlign="center">
                  <Text fontSize="lg" fontWeight="bold">{activeCall.number}</Text>
                  <Text color="teal.500" fontWeight="600" fontSize="2xl">{formatDuration(activeCall.duration)}</Text>
                  <Text color="gray.500" fontSize="sm">Call in progress...</Text>
                </Box>
                <Textarea 
                  placeholder="Take notes during the call..."
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  rows={4}
                />
                <Button colorScheme="red" size="lg" w="100%" borderRadius="full" onClick={endCall}>
                  End Call
                </Button>
              </VStack>
            ) : (
              <VStack spacing={6}>
                <Flex w="100%" align="center">
                  <Input 
                    size="lg" 
                    fontSize="2xl" 
                    textAlign="center" 
                    border="none" 
                    _focus={{ boxShadow: 'none' }}
                    value={dialNumber}
                    onChange={(e) => setDialNumber(e.target.value)}
                    placeholder="Enter number"
                  />
                  <IconButton icon={<FiDelete />} variant="ghost" onClick={handleBackspace} isDisabled={!dialNumber} />
                </Flex>
                
                <SimpleGrid columns={3} spacing={4} w="100%">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(digit => (
                    <Button key={digit} size="lg" variant="ghost" bg="gray.50" fontSize="xl" borderRadius="full" onClick={() => handleDialClick(digit)}>
                      {digit}
                    </Button>
                  ))}
                </SimpleGrid>
                
                <Button colorScheme="green" size="lg" w="100%" borderRadius="full" leftIcon={<FiPhone />} onClick={startCall}>
                  Call
                </Button>
              </VStack>
            )}
          </Box>

          {/* Call History & Analytics */}
          <Box flex="1">
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
              <Box bg="white" p={5} borderRadius="xl" border="1px" borderColor="gray.200">
                <Text color="gray.500" fontSize="sm" fontWeight="bold">TOTAL CALLS</Text>
                <Heading size="lg" mt={2}>{calls.length}</Heading>
              </Box>
              <Box bg="white" p={5} borderRadius="xl" border="1px" borderColor="gray.200">
                <Text color="gray.500" fontSize="sm" fontWeight="bold">TOTAL DURATION</Text>
                <Heading size="lg" mt={2}>{formatDuration(calls.reduce((acc, call) => acc + (call.duration || 0), 0))}</Heading>
              </Box>
              <Box bg="white" p={5} borderRadius="xl" border="1px" borderColor="gray.200">
                <Text color="gray.500" fontSize="sm" fontWeight="bold">MISSED CALLS</Text>
                <Heading size="lg" mt={2} color="red.500">
                  {calls.filter(c => c.direction === 'MISSED').length}
                </Heading>
              </Box>
            </SimpleGrid>

            <Box bg="white" borderRadius="xl" border="1px" borderColor="gray.200" overflow="hidden">
              <Tabs colorScheme="teal">
                <TabList px={4} pt={2} bg="gray.50">
                  <Tab>All Calls</Tab>
                  <Tab>Missed</Tab>
                  <Tab>Recordings</Tab>
                </TabList>
                
                <TabPanels>
                  <TabPanel p={0}>
                    {loading ? (
                      <Flex justify="center" p={10}><Spinner color="teal.500" /></Flex>
                    ) : calls.length === 0 ? (
                      <Text p={6} textAlign="center" color="gray.500">No calls logged yet.</Text>
                    ) : (
                      <VStack align="stretch" spacing={0} divider={<Divider />}>
                        {calls.map(call => (
                          <Flex key={call._id} p={4} align="center" _hover={{ bg: 'gray.50' }}>
                            <Box mr={4} p={3} bg="gray.50" borderRadius="full">
                              {getCallIcon(call.direction)}
                            </Box>
                            <Box flex="1">
                              <Text fontWeight="bold">{call.leadId?.name || 'Unknown Lead'}</Text>
                              <Text fontSize="sm" color="gray.500">{call.notes || 'No notes'}</Text>
                            </Box>
                            <Box textAlign="right">
                              <Text fontSize="sm" fontWeight="bold">{formatDuration(call.duration || 0)}</Text>
                              <Text fontSize="xs" color="gray.500">{format(new Date(call.createdAt), 'MMM d, h:mm a')}</Text>
                            </Box>
                            {call.recordingUrl && (
                              <IconButton ml={4} icon={<FiPlay />} size="sm" colorScheme="teal" variant="outline" aria-label="Play recording" />
                            )}
                          </Flex>
                        ))}
                      </VStack>
                    )}
                  </TabPanel>
                  <TabPanel p={4}>
                    <Text color="gray.500" textAlign="center">No missed calls.</Text>
                  </TabPanel>
                  <TabPanel p={4}>
                    <Text color="gray.500" textAlign="center">No recordings available.</Text>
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
