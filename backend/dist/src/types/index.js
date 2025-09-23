"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationStatus = exports.RegistryType = exports.ProjectType = exports.VerificationLevel = exports.VerificationStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["PROJECT_DEVELOPER"] = "PROJECT_DEVELOPER";
    UserRole["COMPANY_BUYER"] = "COMPANY_BUYER";
    UserRole["AUDITOR"] = "AUDITOR";
    UserRole["PLATFORM_ADMIN"] = "PLATFORM_ADMIN";
    UserRole["VERIFICATION_OFFICER"] = "VERIFICATION_OFFICER";
})(UserRole || (exports.UserRole = UserRole = {}));
var VerificationStatus;
(function (VerificationStatus) {
    VerificationStatus["UNVERIFIED"] = "UNVERIFIED";
    VerificationStatus["PENDING"] = "PENDING";
    VerificationStatus["VERIFIED"] = "VERIFIED";
    VerificationStatus["REJECTED"] = "REJECTED";
    VerificationStatus["SUSPENDED"] = "SUSPENDED";
})(VerificationStatus || (exports.VerificationStatus = VerificationStatus = {}));
var VerificationLevel;
(function (VerificationLevel) {
    VerificationLevel["BASIC"] = "BASIC";
    VerificationLevel["ENHANCED"] = "ENHANCED";
    VerificationLevel["PREMIUM"] = "PREMIUM";
})(VerificationLevel || (exports.VerificationLevel = VerificationLevel = {}));
var ProjectType;
(function (ProjectType) {
    ProjectType["SOLAR"] = "SOLAR";
    ProjectType["WIND"] = "WIND";
    ProjectType["FOREST"] = "FOREST";
    ProjectType["MANGROVE"] = "MANGROVE";
    ProjectType["BIOMASS"] = "BIOMASS";
    ProjectType["HYDRO"] = "HYDRO";
    ProjectType["GEOTHERMAL"] = "GEOTHERMAL";
})(ProjectType || (exports.ProjectType = ProjectType = {}));
var RegistryType;
(function (RegistryType) {
    RegistryType["VERRA"] = "VERRA";
    RegistryType["GOLD_STANDARD"] = "GOLD_STANDARD";
    RegistryType["GOVERNMENT"] = "GOVERNMENT";
    RegistryType["OTHER"] = "OTHER";
})(RegistryType || (exports.RegistryType = RegistryType = {}));
var ValidationStatus;
(function (ValidationStatus) {
    ValidationStatus["PENDING"] = "PENDING";
    ValidationStatus["VALIDATED"] = "VALIDATED";
    ValidationStatus["REJECTED"] = "REJECTED";
})(ValidationStatus || (exports.ValidationStatus = ValidationStatus = {}));
//# sourceMappingURL=index.js.map