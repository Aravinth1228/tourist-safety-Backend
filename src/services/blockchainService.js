const {
  getDigitalIDContract,
  getIncidentContract,
} = require('../config/blockchain');
const QRCode = require('qrcode');

class BlockchainService {
  /**
   * Create Digital ID on blockchain
   */
  async createDigitalID(touristData) {
    try {
      const contract = getDigitalIDContract();
      
      const { touristId, name, nationality, passportNumber, validFrom, validUntil } = touristData;
      
      // Convert dates to Unix timestamp
      const validFromTimestamp = Math.floor(new Date(validFrom).getTime() / 1000);
      const validUntilTimestamp = Math.floor(new Date(validUntil).getTime() / 1000);
      
      // Send transaction
      const tx = await contract.createDigitalID(
        touristId,
        name,
        nationality,
        passportNumber,
        validFromTimestamp,
        validUntilTimestamp
      );
      
      // Wait for confirmation
      const receipt = await tx.wait();
      
      // Generate QR code
      const qrData = JSON.stringify({
        touristId,
        name,
        blockchainHash: receipt.hash,
      });
      
      const qrCode = await QRCode.toDataURL(qrData);
      
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        qrCode,
      };
    } catch (error) {
      console.error('Blockchain createDigitalID error:', error);
      throw new Error(`Failed to create Digital ID: ${error.message}`);
    }
  }
  
  /**
   * Verify Digital ID on blockchain
   */
  async verifyDigitalID(touristId) {
    try {
      const contract = getDigitalIDContract();
      
      const [isValid, status] = await contract.verifyDigitalID(touristId);
      
      return {
        success: true,
        isValid,
        status,
      };
    } catch (error) {
      console.error('Blockchain verifyDigitalID error:', error);
      throw new Error(`Failed to verify Digital ID: ${error.message}`);
    }
  }
  
  /**
   * Get Digital ID details from blockchain
   */
  async getDigitalID(touristId) {
    try {
      const contract = getDigitalIDContract();
      
      const idData = await contract.getDigitalID(touristId);
      
      return {
        success: true,
        data: {
          touristId: idData.touristId,
          name: idData.name,
          nationality: idData.nationality,
          passportNumber: idData.passportNumber,
          validFrom: new Date(Number(idData.validFrom) * 1000),
          validUntil: new Date(Number(idData.validUntil) * 1000),
          isActive: idData.isActive,
          createdAt: new Date(Number(idData.createdAt) * 1000),
        },
      };
    } catch (error) {
      console.error('Blockchain getDigitalID error:', error);
      throw new Error(`Failed to get Digital ID: ${error.message}`);
    }
  }
  
  /**
   * Record incident on blockchain (immutable)
   */
  async recordIncident(incidentData) {
    try {
      const contract = getIncidentContract();
      
      const {
        caseId,
        touristId,
        incidentType,
        location,
        description,
        evidenceHash,
      } = incidentData;
      
      const tx = await contract.recordIncident(
        caseId,
        touristId,
        incidentType,
        JSON.stringify(location),
        description,
        evidenceHash || ''
      );
      
      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error) {
      console.error('Blockchain recordIncident error:', error);
      throw new Error(`Failed to record incident: ${error.message}`);
    }
  }
  
  /**
   * Get incident from blockchain
   */
  async getIncident(caseId) {
    try {
      const contract = getIncidentContract();
      
      const incident = await contract.getIncident(caseId);
      
      return {
        success: true,
        data: {
          caseId: incident.caseId,
          touristId: incident.touristId,
          incidentType: incident.incidentType,
          location: JSON.parse(incident.location),
          description: incident.description,
          evidenceHash: incident.evidenceHash,
          timestamp: new Date(Number(incident.timestamp) * 1000),
          isResolved: incident.isResolved,
          resolutionNotes: incident.resolutionNotes,
        },
      };
    } catch (error) {
      console.error('Blockchain getIncident error:', error);
      throw new Error(`Failed to get incident: ${error.message}`);
    }
  }
  
  /**
   * Get all incidents for a tourist
   */
  async getTouristIncidents(touristId) {
    try {
      const contract = getIncidentContract();
      
      const caseIds = await contract.getTouristIncidents(touristId);
      
      return {
        success: true,
        caseIds: caseIds.map(id => id.toString()),
      };
    } catch (error) {
      console.error('Blockchain getTouristIncidents error:', error);
      throw new Error(`Failed to get tourist incidents: ${error.message}`);
    }
  }
}

module.exports = new BlockchainService();