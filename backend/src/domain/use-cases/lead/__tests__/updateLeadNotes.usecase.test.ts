import { updateLeadNotes } from '../updateLeadNotes.usecase';
import { LeadRepository } from '../../../../repositories/lead.repository';
import { NotFound } from '../../../../errors';

jest.mock('../../../../repositories/lead.repository');

describe('updateLeadNotes', () => {
  const mockLead = {
    id: '123',
    name: 'Test Lead',
    notes: null,
  };

  it('should update notes when lead exists', async () => {
    const updatedLead = { ...mockLead, notes: 'Nova nota' };
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
    (LeadRepository.updateNotes as jest.Mock).mockResolvedValue(updatedLead);

    const result = await updateLeadNotes('123', 'Nova nota');

    expect(result).toEqual(updatedLead);
    expect(LeadRepository.findById).toHaveBeenCalledWith('123');
    expect(LeadRepository.updateNotes).toHaveBeenCalledWith('123', 'Nova nota');
  });

  it('should throw NotFound when lead does not exist', async () => {
    (LeadRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(updateLeadNotes('nonexistent', 'Nota')).rejects.toThrow(NotFound);
    await expect(updateLeadNotes('nonexistent', 'Nota')).rejects.toThrow('Lead não encontrado');
  });

  it('should allow empty notes', async () => {
    const updatedLead = { ...mockLead, notes: '' };
    (LeadRepository.findById as jest.Mock).mockResolvedValue(mockLead);
    (LeadRepository.updateNotes as jest.Mock).mockResolvedValue(updatedLead);

    const result = await updateLeadNotes('123', '');
    expect(result.notes).toBe('');
  });
});
