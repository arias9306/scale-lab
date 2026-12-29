import { Mastra } from '@mastra/core/mastra';
import { backOffice } from './agents/back-office';
import { billing } from './agents/billing';
import { operations } from './agents/operations';
import { orders } from './agents/orders';
import { damagedParcel } from './workflows/damaged-parcel';

export const mastra = new Mastra({
  agents: { operations, billing, orders, backOffice },
  workflows: { damagedParcel },
});
