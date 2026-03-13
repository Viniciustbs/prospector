import { getLeads } from '../getLeads.usecase';
import { LeadRepository } from '../../../../repositories/lead.repository';

jest.mock('../../../../repositories/lead.repository');

describe('getLeads', () => {
  const mockLeads = [
    { id: '1', name: 'Lead 1', segment: 'restaurante', city: 'São Paulo' },
    { id: '2', name: 'Lead 2', segment: 'restaurante', city: 'Rio de Janeiro' },
  ];

  beforeEach(() => {
    (LeadRepository.findAll as jest.Mock).mockResolvedValue(mockLeads);
  });

  it('should return all leads without filters', async () => {
    const result = await getLeads({});
    expect(result).toEqual(mockLeads);
    expect(LeadRepository.findAll).toHaveBeenCalledWith({});
  });

  it('should pass filters to repository', async () => {
    const filters = { classification: 'no_site' as any, status: 'new' as any };
    await getLeads(filters);
    expect(LeadRepository.findAll).toHaveBeenCalledWith(filters);
  });

  it('should pass segment and city filters', async () => {
    const filters = { segment: 'restaurante', city: 'São Paulo' };
    await getLeads(filters);
    expect(LeadRepository.findAll).toHaveBeenCalledWith(filters);
  });

  it('should propagate repository errors', async () => {
    (LeadRepository.findAll as jest.Mock).mockRejectedValue(new Error('DB error'));
    await expect(getLeads({})).rejects.toThrow('DB error');
  });
});
