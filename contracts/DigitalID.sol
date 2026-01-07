// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DigitalID {
    struct TouristID {
        string touristId;        // MongoDB _id reference
        string name;
        string nationality;
        string passportNumber;
        uint256 validFrom;
        uint256 validUntil;
        bool isActive;
        uint256 createdAt;
        address creator;
    }
    
    // Mapping: touristId => TouristID
    mapping(string => TouristID) public digitalIDs;
    
    // Array to track all IDs
    string[] public allTouristIds;
    
    // Events
    event IDCreated(
        string indexed touristId,
        string name,
        uint256 validFrom,
        uint256 validUntil,
        uint256 timestamp
    );
    
    event IDRevoked(
        string indexed touristId,
        uint256 timestamp
    );
    
    event IDRenewed(
        string indexed touristId,
        uint256 newValidUntil,
        uint256 timestamp
    );
    
    // Modifiers
    modifier idExists(string memory _touristId) {
        require(
            bytes(digitalIDs[_touristId].touristId).length > 0,
            "Digital ID does not exist"
        );
        _;
    }
    
    modifier idNotExists(string memory _touristId) {
        require(
            bytes(digitalIDs[_touristId].touristId).length == 0,
            "Digital ID already exists"
        );
        _;
    }
    
    /**
     * @dev Create new Digital ID
     */
    function createDigitalID(
        string memory _touristId,
        string memory _name,
        string memory _nationality,
        string memory _passportNumber,
        uint256 _validFrom,
        uint256 _validUntil
    ) public idNotExists(_touristId) {
        require(_validUntil > _validFrom, "Invalid validity period");
        require(_validFrom <= block.timestamp, "Start date in future");
        
        digitalIDs[_touristId] = TouristID({
            touristId: _touristId,
            name: _name,
            nationality: _nationality,
            passportNumber: _passportNumber,
            validFrom: _validFrom,
            validUntil: _validUntil,
            isActive: true,
            createdAt: block.timestamp,
            creator: msg.sender
        });
        
        allTouristIds.push(_touristId);
        
        emit IDCreated(
            _touristId,
            _name,
            _validFrom,
            _validUntil,
            block.timestamp
        );
    }
    
    /**
     * @dev Verify Digital ID validity
     */
    function verifyDigitalID(string memory _touristId)
        public
        view
        idExists(_touristId)
        returns (bool isValid, string memory status)
    {
        TouristID memory id = digitalIDs[_touristId];
        
        if (!id.isActive) {
            return (false, "REVOKED");
        }
        
        if (block.timestamp < id.validFrom) {
            return (false, "NOT_YET_VALID");
        }
        
        if (block.timestamp > id.validUntil) {
            return (false, "EXPIRED");
        }
        
        return (true, "ACTIVE");
    }
    
    /**
     * @dev Get Digital ID details
     */
    function getDigitalID(string memory _touristId)
        public
        view
        idExists(_touristId)
        returns (TouristID memory)
    {
        return digitalIDs[_touristId];
    }
    
    /**
     * @dev Revoke Digital ID
     */
    function revokeDigitalID(string memory _touristId)
        public
        idExists(_touristId)
    {
        digitalIDs[_touristId].isActive = false;
        emit IDRevoked(_touristId, block.timestamp);
    }
    
    /**
     * @dev Renew Digital ID validity
     */
    function renewDigitalID(
        string memory _touristId,
        uint256 _newValidUntil
    ) public idExists(_touristId) {
        require(
            _newValidUntil > digitalIDs[_touristId].validUntil,
            "New date must be after current expiry"
        );
        
        digitalIDs[_touristId].validUntil = _newValidUntil;
        digitalIDs[_touristId].isActive = true;
        
        emit IDRenewed(_touristId, _newValidUntil, block.timestamp);
    }
    
    /**
     * @dev Get total number of IDs created
     */
    function getTotalIDs() public view returns (uint256) {
        return allTouristIds.length;
    }
    
    /**
     * @dev Check if ID exists
     */
    function idExistsCheck(string memory _touristId)
        public
        view
        returns (bool)
    {
        return bytes(digitalIDs[_touristId].touristId).length > 0;
    }
}