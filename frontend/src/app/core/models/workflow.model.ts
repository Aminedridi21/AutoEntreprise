export interface Workflow {
  id: number;
  name: string;
  description: string;
  n8nWebhookUrl: string;
  type: 'N8N' | 'ODOO' | 'BOTH';
  active: boolean;
  authorizedUsers?: any[];
}