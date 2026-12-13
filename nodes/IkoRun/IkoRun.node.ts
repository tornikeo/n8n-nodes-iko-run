import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

export class IkoRun implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Iko Run',
    name: 'ikoRun',
    icon: { light: 'file:ikoRun.svg', dark: 'file:ikoRun.dark.svg' },
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Publish static HTML pages and compressed images to free public iko.run URLs with no signup or API key',
    defaults: {
      name: 'Iko Run',
    },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Delete Site',
            value: 'delete',
            description: 'Delete a published site using its private edit key',
            action: 'Delete a published site',
          },
          {
            name: 'Publish HTML',
            value: 'publish',
            description: 'Publish a self-contained HTML page to a live public iko.run URL',
            action: 'Publish an HTML page',
          },
          {
            name: 'Update HTML',
            value: 'update',
            description: 'Replace the HTML of an existing site using its private edit key',
            action: 'Update an existing HTML page',
          },
          {
            name: 'Upload Image',
            value: 'uploadImage',
            description: 'Attach a compressed PNG, JPEG, WebP, or GIF image (<=400 KB) to an existing site',
            action: 'Upload an image to a site',
          },
        ],
        default: 'publish',
      },
      {
        displayName: 'HTML Content',
        name: 'html',
        type: 'string',
        typeOptions: {
          rows: 10,
        },
        required: true,
        default: '',
        placeholder: '<!doctype html><html><body><h1>Hello from n8n</h1></body></html>',
        description: 'Self-contained UTF-8 HTML document (up to 2 MB) with CSS and JavaScript inline',
        displayOptions: {
          show: {
            operation: ['publish', 'update'],
          },
        },
      },
      {
        displayName: 'Subdomain Slug',
        name: 'slug',
        type: 'string',
        default: '',
        placeholder: 'weekly-report',
        description: 'Optional custom subdomain (3-40 lowercase letters, digits, or interior hyphens). Omit to generate a unique name.',
        displayOptions: {
          show: {
            operation: ['publish'],
          },
        },
      },
      {
        displayName: 'Subdomain Slug',
        name: 'slugRequired',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'weekly-report',
        description: 'The subdomain slug of the existing iko.run site',
        displayOptions: {
          show: {
            operation: ['update', 'delete', 'uploadImage'],
          },
        },
      },
      {
        displayName: 'Edit Key',
        name: 'editKey',
        type: 'string',
        typeOptions: {
          password: true,
        },
        required: true,
        default: '',
        description: 'Private 64-character hex edit_key returned when the site was created',
        displayOptions: {
          show: {
            operation: ['update', 'delete', 'uploadImage'],
          },
        },
      },
      {
        displayName: 'TTL (Seconds)',
        name: 'ttlSeconds',
        type: 'number',
        default: 0,
        description: 'Optional automatic expiry in seconds (60 to 31536000). Leave 0 for no fixed expiry.',
        displayOptions: {
          show: {
            operation: ['publish'],
          },
        },
      },
      {
        displayName: 'Asset Path',
        name: 'assetPath',
        type: 'string',
        required: true,
        default: 'images/hero.webp',
        placeholder: 'images/hero.webp',
        description: 'Relative site path ending in .png, .jpg, .jpeg, .webp, or .gif (ASCII only, no spaces)',
        displayOptions: {
          show: {
            operation: ['uploadImage'],
          },
        },
      },
      {
        displayName: 'Image Source',
        name: 'imageSource',
        type: 'options',
        options: [
          {
            name: 'Base64 String',
            value: 'base64',
          },
          {
            name: 'Binary Property',
            value: 'binary',
          },
        ],
        default: 'binary',
        description: 'Provide the compressed image (<=400 KB) from an incoming binary field or a base64 string',
        displayOptions: {
          show: {
            operation: ['uploadImage'],
          },
        },
      },
      {
        displayName: 'Binary Property Name',
        name: 'binaryPropertyName',
        type: 'string',
        required: true,
        default: 'data',
        description: 'Name of the binary property holding the compressed image (<=400 KB)',
        displayOptions: {
          show: {
            operation: ['uploadImage'],
            imageSource: ['binary'],
          },
        },
      },
      {
        displayName: 'Image Base64',
        name: 'imageBase64',
        type: 'string',
        required: true,
        default: '',
        description: 'Base64-encoded compressed PNG, JPEG, WebP, or GIF image (<=400 KB decoded)',
        displayOptions: {
          show: {
            operation: ['uploadImage'],
            imageSource: ['base64'],
          },
        },
      },
      {
        displayName: 'Delete Reason',
        name: 'deleteReason',
        type: 'string',
        default: '',
        placeholder: 'cleanup complete',
        description: 'Optional short ASCII note explaining why the page is being deleted',
        displayOptions: {
          show: {
            operation: ['delete'],
          },
        },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i) as string;
        const baseHeaders: IDataObject = {
          'X-Agent-Name': 'n8n-nodes-iko-run',
          'X-Agent-Type': 'workflow',
        };

        let response: IDataObject;

        if (operation === 'publish') {
          const html = this.getNodeParameter('html', i) as string;
          const slug = (this.getNodeParameter('slug', i, '') as string).trim();
          const ttlSeconds = this.getNodeParameter('ttlSeconds', i, 0) as number;
          const qs: IDataObject = {};
          if (slug) qs.slug = slug;
          if (ttlSeconds > 0) qs.ttl_seconds = ttlSeconds;

          const options: IHttpRequestOptions = {
            method: 'POST',
            url: 'https://iko.run/v1/sites',
            qs,
            headers: {
              ...baseHeaders,
              'Content-Type': 'text/html; charset=utf-8',
            },
            body: html,
            json: false,
          };
          const raw = (await this.helpers.httpRequest(options)) as string | IDataObject;
          response = typeof raw === 'string' ? (JSON.parse(raw) as IDataObject) : raw;
        } else if (operation === 'update') {
          const html = this.getNodeParameter('html', i) as string;
          const slug = (this.getNodeParameter('slugRequired', i) as string).trim();
          const editKey = (this.getNodeParameter('editKey', i) as string).trim();

          const options: IHttpRequestOptions = {
            method: 'PUT',
            url: `https://iko.run/v1/sites/${encodeURIComponent(slug)}`,
            headers: {
              ...baseHeaders,
              Authorization: `Bearer ${editKey}`,
              'Content-Type': 'text/html; charset=utf-8',
            },
            body: html,
            json: false,
          };
          const raw = (await this.helpers.httpRequest(options)) as string | IDataObject;
          response = typeof raw === 'string' ? (JSON.parse(raw) as IDataObject) : raw;
        } else if (operation === 'delete') {
          const slug = (this.getNodeParameter('slugRequired', i) as string).trim();
          const editKey = (this.getNodeParameter('editKey', i) as string).trim();
          const deleteReason = (this.getNodeParameter('deleteReason', i, '') as string).trim();

          const headers: IDataObject = {
            ...baseHeaders,
            Authorization: `Bearer ${editKey}`,
          };
          if (deleteReason) headers['X-Agent-Delete-Reason'] = deleteReason;

          const options: IHttpRequestOptions = {
            method: 'DELETE',
            url: `https://iko.run/v1/sites/${encodeURIComponent(slug)}`,
            headers,
            json: true,
          };
          response = (await this.helpers.httpRequest(options)) as IDataObject;
        } else if (operation === 'uploadImage') {
          const slug = (this.getNodeParameter('slugRequired', i) as string).trim();
          const editKey = (this.getNodeParameter('editKey', i) as string).trim();
          const assetPath = (this.getNodeParameter('assetPath', i) as string).trim().replace(/^\/+/, '');
          const imageSource = this.getNodeParameter('imageSource', i) as string;

          let bytes: Buffer;
          if (imageSource === 'binary') {
            const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
            bytes = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);
          } else {
            const b64 = (this.getNodeParameter('imageBase64', i) as string)
              .replace(/^data:image\/[a-z.+-]+;base64,/i, '')
              .replace(/\s+/g, '');
            bytes = Buffer.from(b64, 'base64');
          }

          const encodedPath = assetPath.split('/').map(encodeURIComponent).join('/');
          const options: IHttpRequestOptions = {
            method: 'PUT',
            url: `https://iko.run/v1/sites/${encodeURIComponent(slug)}/assets/${encodedPath}`,
            headers: {
              ...baseHeaders,
              Authorization: `Bearer ${editKey}`,
              'Content-Type': 'application/octet-stream',
            },
            body: bytes,
            json: false,
          };
          const raw = (await this.helpers.httpRequest(options)) as string | IDataObject;
          response = typeof raw === 'string' ? (JSON.parse(raw) as IDataObject) : raw;
        } else {
          throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
        }

        returnData.push({
          json: response,
          pairedItem: { item: i },
        });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: error instanceof Error ? error.message : String(error) },
            pairedItem: { item: i },
          });
          continue;
        }
        throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
      }
    }

    return [returnData];
  }
}
