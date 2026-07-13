'use client';

import { useState } from 'react';
import {
  Box, Flex, VStack, Text, Input, Button,
  Tabs, TabList, TabPanels, Tab, TabPanel,
  useToast, Heading, Icon, FormLabel, FormControl
} from '@chakra-ui/react';
import { FiTrendingUp, FiLock, FiUser, FiMail } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // const res = await fetch('http://localhost:5000/api/v1/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, password })
      // });
      const res = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        login(data.token, data.data);
      } else {
        toast({ title: 'Error', description: data.error, status: 'error', duration: 3000 });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Network error', status: 'error', duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // const res = await fetch('http://localhost:5000/api/v1/auth/activate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ accessCode, name, email, password })
      // });
      const res = await fetch(`${API_URL}/api/v1/auth/activate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accessCode,
          name,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (data.success) {
        login(data.token, data.data);
      } else {
        toast({ title: 'Error', description: data.error, status: 'error', duration: 3000 });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Network error', status: 'error', duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex minH="100vh" align="center" justify="center" bg="gray.50">
      <Box bg="white" p={8} rounded="xl" shadow="lg" maxW="md" w="full">
        <Flex align="center" justify="center" mb={6}>
          <Icon as={FiTrendingUp} boxSize={8} color="teal.500" mr={3} />
          <Heading size="lg">GrowEasy CRM</Heading>
        </Flex>

        <Tabs isFitted variant="enclosed" colorScheme="teal">
          <TabList mb="1em">
            <Tab>Employee Login</Tab>
            <Tab>Owner Activate</Tab>
          </TabList>

          <TabPanels>
            <TabPanel px={0}>
              <form onSubmit={handleLogin}>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Email</FormLabel>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Password</FormLabel>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                  </FormControl>
                  <Button
                    type="submit"
                    colorScheme="teal"
                    width="full"
                    isLoading={loading}
                  >
                    Log In
                  </Button>
                </VStack>
              </form>
            </TabPanel>

            <TabPanel px={0}>
              <form onSubmit={handleActivate}>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Access Code</FormLabel>
                    <Input
                      type="text"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="OWNER-ACTIVATE-XXXX"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Full Name</FormLabel>
                    <Input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Email</FormLabel>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Owner email"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>Set Password</FormLabel>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                    />
                  </FormControl>
                  <Button
                    type="submit"
                    colorScheme="teal"
                    width="full"
                    isLoading={loading}
                  >
                    Activate & Log In
                  </Button>
                </VStack>
              </form>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Box>
    </Flex>
  );
}
