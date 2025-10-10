import { azureConfig } from '../config/azureConfig';

interface SearchFilters {
  fileType?: string;
  dateRange?: {
    start?: string;
    end?: string;
  };
  category?: string;
}

interface SearchResult {
  id: string;
  title: string;
  content: string;
  url: string;
  fields?: { [key: string]: string };
  metadata: {
    fileName: string;
    fileType: string;
    uploadDate: string;
    fileSize: number;
    category?: string;
  };
  score: number;
  highlights?: string[];
}

interface SearchResponse {
  results: SearchResult[];
  totalCount: number;
  facets?: any;
}

class SearchService {
  private baseUrl: string;
  private apiKey: string;
  private indexName: string;

  constructor() {
    this.baseUrl = azureConfig.cognitiveSearch.endpoint;
    this.apiKey = azureConfig.cognitiveSearch.apiKey;
    this.indexName = azureConfig.cognitiveSearch.indexName;
  }

  private buildSearchUrl(query: string, filters?: SearchFilters, top: number = 20, skip: number = 0): string {
    const params = new URLSearchParams({
      'api-version': '2023-11-01',
      'search': query,
      'searchMode': 'all',
      'queryType': 'simple',
      'highlight': 'content',
      'highlightPreTag': '<mark>',
      'highlightPostTag': '</mark>',
      'top': top.toString(),
      'skip': skip.toString(),
      'count': 'true',
      'facets': 'metadata/fileType,metadata/category'
    });

    // Add filters
    const filterClauses: string[] = [];
    
    if (filters?.fileType) {
      filterClauses.push(`metadata/fileType eq '${filters.fileType}'`);
    }
    
    if (filters?.category) {
      filterClauses.push(`metadata/category eq '${filters.category}'`);
    }
    
    if (filters?.dateRange?.start) {
      filterClauses.push(`metadata/uploadDate ge ${filters.dateRange.start}T00:00:00Z`);
    }
    
    if (filters?.dateRange?.end) {
      filterClauses.push(`metadata/uploadDate le ${filters.dateRange.end}T23:59:59Z`);
    }

    if (filterClauses.length > 0) {
      params.append('$filter', filterClauses.join(' and '));
    }

    return `${this.baseUrl}/indexes/${this.indexName}/docs/search?${params.toString()}`;
  }

  async search(query: string, filters?: SearchFilters, top: number = 20, skip: number = 0): Promise<SearchResponse> {
    try {
      const url = this.buildSearchUrl(query, filters, top, skip);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.apiKey
        },
        body: JSON.stringify({
          search: query,
          searchMode: 'all',
          queryType: 'simple',
          highlight: 'content',
          highlightPreTag: '<mark>',
          highlightPostTag: '</mark>',
          top: top,
          skip: skip,
          count: true,
          facets: ['metadata/fileType', 'metadata/category'],
          ...(filters && this.buildFilterObject(filters))
        })
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        results: data.value.map((item: any) => ({
          id: item.id,
          title: item.metadata?.fileName || 'Untitled Document',
          content: item.content || '',
          url: item.url || '',
          fields: item.fields || undefined,
          metadata: {
            fileName: item.metadata?.fileName || 'Unknown',
            fileType: item.metadata?.fileType || 'unknown',
            uploadDate: item.metadata?.uploadDate || new Date().toISOString(),
            fileSize: item.metadata?.fileSize || 0,
            category: item.metadata?.category
          },
          score: item['@search.score'] || 0,
          highlights: item['@search.highlights']?.content || []
        })),
        totalCount: data['@odata.count'] || 0,
        facets: data['@search.facets']
      };
    } catch (error) {
      console.error('Search error:', error);
      throw new Error('Failed to perform search. Please try again.');
    }
  }

  private buildFilterObject(filters: SearchFilters): any {
    const filterClauses: string[] = [];
    
    if (filters.fileType) {
      filterClauses.push(`metadata/fileType eq '${filters.fileType}'`);
    }
    
    if (filters.category) {
      filterClauses.push(`metadata/category eq '${filters.category}'`);
    }
    
    if (filters.dateRange?.start) {
      filterClauses.push(`metadata/uploadDate ge ${filters.dateRange.start}T00:00:00Z`);
    }
    
    if (filters.dateRange?.end) {
      filterClauses.push(`metadata/uploadDate le ${filters.dateRange.end}T23:59:59Z`);
    }

    return filterClauses.length > 0 ? { filter: filterClauses.join(' and ') } : {};
  }

  async suggest(query: string, top: number = 5): Promise<string[]> {
    try {
      const url = `${this.baseUrl}/indexes/${this.indexName}/docs/suggest?api-version=2023-11-01`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.apiKey
        },
        body: JSON.stringify({
          search: query,
          suggesterName: 'sg', // You'll need to configure this in your search index
          top: top,
          fuzzy: true
        })
      });

      if (!response.ok) {
        throw new Error(`Suggest failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.value.map((item: any) => item.text);
    } catch (error) {
      console.error('Suggest error:', error);
      return [];
    }
  }

  async updateFields(id: string, fields: { [key: string]: string }): Promise<boolean> {
    try {
      const url = `${this.baseUrl}/indexes/${this.indexName}/docs/index?api-version=2023-11-01`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.apiKey
        },
        body: JSON.stringify({
          value: [
            {
              '@search.action': 'mergeOrUpload',
              id: id,
              fields: fields
            }
          ]
        })
      });

      if (!response.ok) {
        console.error('Update fields failed:', response.status, response.statusText);
        return false;
      }

      const data = await response.json();
      const status = Array.isArray(data.value) ? data.value[0]?.status : 'success';
      return status === 'success' || status === 200;
    } catch (error) {
      console.error('Update fields error:', error);
      return false;
    }
  }
}

export const searchService = new SearchService();
export type { SearchResult, SearchFilters, SearchResponse };