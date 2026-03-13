import { updateLeadStatus } from '../updateLeadStatus.usecase';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { LeadStatus } from '../../../entities/leadStatus';
import { NotFound } from '../../../../errors';

jest.mock('../../../../repositories/lead.repository');

describe('updateLeadStatus', () => {
  const mockLead = {
    id: '123',
    name: 'Test Lead',
    status: LeadStatus.NEW,
  };

  const updatedLead = {
    ...mockLead,
    status: LeadStatus.CONTACTED,
  };

  it('should update status for valid transition', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
    (LeadRepository.updateStatus as jest.Mock).mockResolvedValue(updatedLead);

    const result = await updateLeadStatus('123', LeadStatus.CONTACTED);

    expect(result).toEqual(updatedLead);
    expect(LeadRepository.findById).toHaveBeenCalledWith('123');
    expect(LeadRepository.updateStatus).toHaveBeenCalledWith('123', LeadStatus.CONTACTED);
  });

  it('should throw NotFound when lead does not exist', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(updateLeadStatus('nonexistent', LeadStatus.CONTACTED)).rejects.toThrow(NotFound);
  });

  it('should throw error for invalid transition', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);

    await expect(updateLeadStatus('123', LeadStatus.CONVERTED)).rejects.toThrow(
      'Transição inválida',
    );
  });

  it('should allow discarding from NEW', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
    (LeadRepository.updateStatus as jest.Mock).mockResolvedValue({
      ...mockLead,
      status: LeadStatus.DISCARDED,
    });

    const result = await updateLeadStatus('123', LeadStatus.DISCARDED);
    expect(result.status).toBe(LeadStatus.DISCARDED);
  });

  it('should allow recovering from DISCARDED to NEW', async () => {
    const discardedLead = { ...mockLead, status: LeadStatus.DISCARDED };
    (LeadRepository.findById as jest.Mock).mockResolvedValue(discardedLead);
    (LeadRepository.updateStatus as jest.Mock).mockResolvedValue({
      ...discardedLead,
      status: LeadStatus.NEW,
    });

    const result = await updateLeadStatus('123', LeadStatus.NEW);
    expect(result.status).toBe(LeadStatus.NEW);
  });

  it('should not allow skipping steps in the pipeline', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);

    await expect(updateLeadStatus('123', LeadStatus.PROPOSAL_SENT)).rejects.toThrow(
      'Transição inválida',
    );
  });
});
