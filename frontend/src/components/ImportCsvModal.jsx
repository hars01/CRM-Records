import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Button,
  Text,
  VStack,
  Icon,
  Box,
  Flex,
  useToast,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
} from '@chakra-ui/react';
import { FiUploadCloud, FiFileText } from 'react-icons/fi';
import { useCsv } from '@/context/CsvContext.jsx';
import { parseCSVFile, validateCSVFile } from '@/utils/csvParser.js';
import { importCsv } from '@/utils/api.js';

export function ImportCsvModal({ isOpen, onClose }) {
  const toast = useToast();
  const { setFile, setCsvData, headers, rows, totalRows, file, reset, setImportResults } = useCsv();
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;

    const validation = validateCSVFile(selectedFile);
    if (!validation.valid) {
      toast({ title: 'Invalid File', description: validation.error, status: 'error' });
      return;
    }

    setIsParsing(true);
    try {
      setFile(selectedFile);
      const result = await parseCSVFile(selectedFile);
      
      if (result.headers.length === 0) throw new Error('No headers found');
      
      setCsvData(result.headers, result.rows.slice(0, 5), result.totalRows); // Show preview of 5 rows
    } catch (err) {
      toast({ title: 'Error', description: err.message, status: 'error' });
      reset();
    } finally {
      setIsParsing(false);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setIsImporting(true);
    try {
      const result = await importCsv(file);
      setImportResults(result.data.records, result.data.skippedRows, {
        totalImported: result.data.totalImported,
        totalSkipped: result.data.totalSkipped,
        processingTime: result.data.processingTime,
        originalTotalRows: result.data.originalTotalRows,
      });
      toast({ title: 'Success', description: `${result.data.totalImported} leads imported successfully.`, status: 'success' });
      onClose();
      // In a real app, we might trigger a refresh of the leads table here
    } catch (err) {
      toast({ title: 'Import Failed', description: err.message || 'Server error', status: 'error' });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="3xl" isCentered>
      <ModalOverlay backdropFilter="blur(3px)" />
      <ModalContent borderRadius="2xl" p={2}>
        <ModalHeader>
          <Text fontSize="xl" fontWeight={700}>Import Leads via CSV</Text>
          <Text fontSize="sm" color="gray.500" fontWeight={400} mt={1}>
            Upload a CSV file to bulk import leads into your system.
          </Text>
        </ModalHeader>
        <ModalCloseButton mt={3} />
        
        <ModalBody pb={6}>
          {!file ? (
            // Upload View
            <Box
              border="2px dashed"
              borderColor="gray.200"
              borderRadius="xl"
              p={10}
              textAlign="center"
              bg="gray.50"
              cursor="pointer"
              _hover={{ borderColor: 'teal.400', bg: 'teal.50' }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
              <Icon as={FiUploadCloud} boxSize={10} color="teal.500" mb={4} />
              <Text fontSize="lg" fontWeight={700}>Drop your CSV file here</Text>
              <Text fontSize="sm" color="gray.500" mb={6}>or click to browse files</Text>
              
              <Badge colorScheme="gray" borderRadius="full" px={3} py={1} mb={4} textTransform="none">
                Supported file: .csv (max 5MB)
              </Badge>
              
              <Text fontSize="xs" color="gray.400" maxW="400px" mx="auto" mb={6}>
                Required headers: created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note. Template includes default + custom CRM fields to reduce upload errors.
              </Text>
              
              <Button size="sm" variant="outline" colorScheme="teal" borderRadius="full">
                Download Sample CSV Template
              </Button>
            </Box>
          ) : (
            // Preview View
            <Box>
              <Flex align="center" bg="teal.50" p={3} borderRadius="lg" border="1px" borderColor="teal.100" mb={6}>
                <Box p={2} bg="white" borderRadius="md" mr={3}>
                  <Icon as={FiFileText} color="teal.500" boxSize={5} />
                </Box>
                <Box flex={1}>
                  <Text fontSize="sm" fontWeight={600} color="gray.800">{file.name}</Text>
                  <Text fontSize="xs" color="gray.500">{(file.size / 1024).toFixed(2)} KB • {totalRows} rows</Text>
                </Box>
                <Icon as={ModalCloseButton} position="static" onClick={reset} />
              </Flex>

              <Box overflowX="auto" border="1px" borderColor="gray.200" borderRadius="xl">
                <Table size="sm" variant="simple">
                  <Thead bg="gray.50">
                    <Tr>
                      {headers.slice(0, 5).map((h) => (
                        <Th key={h} py={3} fontSize="xs" color="gray.500" textTransform="uppercase">{h}</Th>
                      ))}
                      {headers.length > 5 && <Th py={3}>...</Th>}
                    </Tr>
                  </Thead>
                  <Tbody>
                    {rows.map((row, i) => (
                      <Tr key={i}>
                        {headers.slice(0, 5).map((h) => (
                          <Td key={h} py={3} fontSize="sm" color="gray.700" isTruncated maxW="150px">
                            {row[h] || '-'}
                          </Td>
                        ))}
                        {headers.length > 5 && <Td>...</Td>}
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            </Box>
          )}

          <Flex justify="space-between" mt={8}>
            <Button variant="ghost" onClick={onClose} w="48%" color="gray.600" borderRadius="xl">
              Cancel
            </Button>
            <Button 
              colorScheme="orange" 
              bg="#ff7a59" 
              w="48%" 
              borderRadius="xl"
              isDisabled={!file || isParsing}
              isLoading={isImporting}
              onClick={handleImport}
              _hover={{ bg: '#ff623d' }}
            >
              Upload File
            </Button>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
