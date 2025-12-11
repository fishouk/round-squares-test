import { prisma } from '../config/database';
import { RoundStatus, TapResponse, UserRole } from '../types';

export class TapService {
  private calculateScore(tapCount: number): number {
    // Каждый 11-й тап дает 10 очков (вместо 1), остальные по 1 очку
    // Примеры: 10 тапов = 10 очков, 11 тапов = 20 очков (10*1 + 1*10), 32 тапа = 50 очков (30*1 + 2*10)
    const bonusTaps = Math.floor(tapCount / 11); // количество "одиннадцатых" тапов
    const regularTaps = tapCount - bonusTaps; // все остальные тапы по 1 очку
    return regularTaps + bonusTaps * 10;
  }

  async tap(userId: string, roundId: string, userRole: UserRole): Promise<TapResponse> {
    return await prisma.$transaction(async (tx) => {
      const round = await tx.round.findUnique({
        where: { id: roundId },
        select: {
          id: true,
          startDate: true,
          endDate: true,
          status: true,
        },
      });

      if (!round) {
        throw new Error('Round not found');
      }

      const now = new Date();
      
      if (now < round.startDate || now >= round.endDate) {
        throw new Error('Round is not active');
      }

      if (round.status !== RoundStatus.ACTIVE) {
        throw new Error('Round is not active');
      }

      let tap = await tx.tap.findUnique({
        where: {
          userId_roundId: {
            userId,
            roundId,
          },
        },
      });

      let newTapCount: number;
      let newScore: number;
      let oldScore = 0;

      if (!tap) {
        newTapCount = 1;
        newScore = userRole === UserRole.NIKITA ? 0 : this.calculateScore(newTapCount);

        tap = await tx.tap.create({
          data: {
            userId,
            roundId,
            tapCount: newTapCount,
            score: newScore,
          },
        });
      } else {
        oldScore = tap.score;
        newTapCount = tap.tapCount + 1;
        newScore = userRole === UserRole.NIKITA ? 0 : this.calculateScore(newTapCount);

        tap = await tx.tap.update({
          where: {
            userId_roundId: {
              userId,
              roundId,
            },
          },
          data: {
            tapCount: newTapCount,
            score: newScore,
          },
        });
      }

      const scoreIncrement = userRole === UserRole.NIKITA ? 0 : (newScore - oldScore);
      
      if (scoreIncrement > 0) {
        await tx.round.update({
          where: { id: roundId },
          data: {
            totalScore: {
              increment: scoreIncrement,
            },
          },
        });
      }

      return {
        myScore: newScore,
        tapCount: newTapCount,
      };
    }, {
      isolationLevel: 'Serializable',
      maxWait: 5000,
      timeout: 10000,
    });
  }
}

