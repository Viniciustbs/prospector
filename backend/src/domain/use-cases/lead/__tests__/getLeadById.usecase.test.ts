import { getLeadById } from '../getLeadById.usecase';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { NotFound } from '../../../../errors';

jest.mock('../../../../repositories/lead.repository');

describe('getLeadById', () => {
  const mockLead = {
    id: '123',
    name: 'Test Lead',
    segment: 'restaurante',
    city: 'São Paulo',
    status: 'new',
  };

  it('should return lead when found', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);

    const result = await getLeadById('123');

    expect(result).toEqual(mockLead);
    expect(LeadRepository.findById).toHaveBeenCalledWith('123');
  });

  it('should throw NotFound when lead does not exist', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(getLeadById('nonexistent')).rejects.toThrow(NotFound);
    await expect(getLeadById('nonexistent')).rejects.toThrow('Lead não encontrado');
  });

  it('should propagate repository errors', async () => {
    (LeadRepository.findById as jest.Mock).mockRejectedValue(new Error('DB error'));
    await expect(getLeadById('123')).rejects.toThrow('DB error');
  });
});
