/**
 * Supply Chain Vulnerability Monitor Service
 * DEPRECATED: Now delegates to the unified shipping service.
 * The /api/supply-chain endpoint still works for backwards compatibility
 * but returns data from the merged shipping + supply chain assessment.
 */

import { shippingService } from './shipping.service.js';

class SupplyChainService {
  async getCombinedData() {
    // Delegate to the unified shipping service
    return shippingService.getCombinedData();
  }
}

export const supplyChainService = new SupplyChainService();
export default supplyChainService;
