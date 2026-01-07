// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract IncidentRecord {
    struct Incident {
        string caseId;           // E-FIR case ID
        string touristId;        // MongoDB tourist ID
        string incidentType;     // PANIC, THEFT, ASSAULT, etc.
        string location;         // Coordinates or location name
        string description;
        string evidenceHash;     // IPFS hash for evidence files
        uint256 timestamp;
        address reportedBy;      // Authority who reported
        bool isResolved;
        string resolutionNotes;
        uint256 resolvedAt;
    }
    
    // Mapping: caseId => Incident
    mapping(string => Incident) public incidents;
    
    // Array of all case IDs
    string[] public allCaseIds;
    
    // Mapping: touristId => array of case IDs
    mapping(string => string[]) public touristIncidents;
    
    // Events
    event IncidentRecorded(
        string indexed caseId,
        string indexed touristId,
        string incidentType,
        uint256 timestamp
    );
    
    event IncidentResolved(
        string indexed caseId,
        string resolutionNotes,
        uint256 timestamp
    );
    
    // Modifiers
    modifier caseExists(string memory _caseId) {
        require(
            bytes(incidents[_caseId].caseId).length > 0,
            "Case does not exist"
        );
        _;
    }
    
    modifier caseNotExists(string memory _caseId) {
        require(
            bytes(incidents[_caseId].caseId).length == 0,
            "Case already exists"
        );
        _;
    }
    
    /**
     * @dev Record new incident (immutable)
     */
    function recordIncident(
        string memory _caseId,
        string memory _touristId,
        string memory _incidentType,
        string memory _location,
        string memory _description,
        string memory _evidenceHash
    ) public caseNotExists(_caseId) {
        incidents[_caseId] = Incident({
            caseId: _caseId,
            touristId: _touristId,
            incidentType: _incidentType,
            location: _location,
            description: _description,
            evidenceHash: _evidenceHash,
            timestamp: block.timestamp,
            reportedBy: msg.sender,
            isResolved: false,
            resolutionNotes: "",
            resolvedAt: 0
        });
        
        allCaseIds.push(_caseId);
        touristIncidents[_touristId].push(_caseId);
        
        emit IncidentRecorded(
            _caseId,
            _touristId,
            _incidentType,
            block.timestamp
        );
    }
    
    /**
     * @dev Get incident details
     */
    function getIncident(string memory _caseId)
        public
        view
        caseExists(_caseId)
        returns (Incident memory)
    {
        return incidents[_caseId];
    }
    
    /**
     * @dev Mark incident as resolved
     */
    function resolveIncident(
        string memory _caseId,
        string memory _resolutionNotes
    ) public caseExists(_caseId) {
        require(!incidents[_caseId].isResolved, "Already resolved");
        
        incidents[_caseId].isResolved = true;
        incidents[_caseId].resolutionNotes = _resolutionNotes;
        incidents[_caseId].resolvedAt = block.timestamp;
        
        emit IncidentResolved(_caseId, _resolutionNotes, block.timestamp);
    }
    
    /**
     * @dev Get all incidents for a tourist
     */
    function getTouristIncidents(string memory _touristId)
        public
        view
        returns (string[] memory)
    {
        return touristIncidents[_touristId];
    }
    
    /**
     * @dev Get total number of incidents
     */
    function getTotalIncidents() public view returns (uint256) {
        return allCaseIds.length;
    }
    
    /**
     * @dev Check if case exists
     */
    function caseExistsCheck(string memory _caseId)
        public
        view
        returns (bool)
    {
        return bytes(incidents[_caseId].caseId).length > 0;
    }
}