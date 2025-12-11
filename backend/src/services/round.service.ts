import { prisma } from '../config/database';
import { config } from '../config/env';
import { RoundStatus, RoundInfo } from '../types';

export class RoundService {
  private getCurrentStatus(_cooldownStart: Date, startDate: Date, endDate: Date): RoundStatus {
    const now = new Date();
    
    // Cooldown - это период от создания до startDate
    if (now < startDate) {
      return RoundStatus.COOLDOWN;
    }
    
    // Active - это период от startDate до endDate
    if (now >= startDate && now < endDate) {
      return RoundStatus.ACTIVE;
    }
    
    // После endDate раунд завершен
    return RoundStatus.FINISHED;
  }

  async createRound(): Promise<RoundInfo> {
    const now = new Date();
    const cooldownStart = new Date(now);
    const startDate = new Date(now.getTime() + config.cooldownDuration * 1000);
    const endDate = new Date(startDate.getTime() + config.roundDuration * 1000);

    const round = await prisma.round.create({
      data: {
        cooldownStart,
        startDate,
        endDate,
        status: RoundStatus.COOLDOWN,
        totalScore: 0,
      },
    });

    return {
      id: round.id,
      startDate: round.startDate.toISOString(),
      endDate: round.endDate.toISOString(),
      cooldownStart: round.cooldownStart.toISOString(),
      status: round.status as RoundStatus,
      totalScore: round.totalScore,
    };
  }

  async getRounds(userId?: string): Promise<RoundInfo[]> {
    // Показываем все раунды, не только активные
    const rounds = await prisma.round.findMany({
      orderBy: {
        cooldownStart: 'desc',
      },
    });

    const roundInfos: RoundInfo[] = [];

    for (const round of rounds) {
      // Убеждаемся что даты - это Date объекты
      const cooldownStart = new Date(round.cooldownStart);
      const startDate = new Date(round.startDate);
      const endDate = new Date(round.endDate);
      
      const currentStatus = this.getCurrentStatus(
        cooldownStart,
        startDate,
        endDate
      );

      if (currentStatus !== round.status) {
        await prisma.round.update({
          where: { id: round.id },
          data: { status: currentStatus },
        });
      }

      let myScore: number | undefined;
      if (userId) {
        const tap = await prisma.tap.findUnique({
          where: {
            userId_roundId: {
              userId,
              roundId: round.id,
            },
          },
        });
        myScore = tap?.score ?? 0;
      }

      roundInfos.push({
        id: round.id,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        cooldownStart: cooldownStart.toISOString(),
        status: currentStatus,
        totalScore: round.totalScore,
        myScore,
      });
    }

    return roundInfos;
  }

  async getRound(roundId: string, userId?: string): Promise<RoundInfo> {
    const round = await prisma.round.findUnique({
      where: { id: roundId },
    });

    if (!round) {
      throw new Error('Round not found');
    }

    // Убеждаемся что даты - это Date объекты
    const cooldownStart = new Date(round.cooldownStart);
    const startDate = new Date(round.startDate);
    const endDate = new Date(round.endDate);

    const currentStatus = this.getCurrentStatus(
      cooldownStart,
      startDate,
      endDate
    );

    if (currentStatus !== round.status) {
      await prisma.round.update({
        where: { id: roundId },
        data: { status: currentStatus },
      });
    }

    const roundInfo: RoundInfo = {
      id: round.id,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      cooldownStart: cooldownStart.toISOString(),
      status: currentStatus,
      totalScore: round.totalScore,
    };

    // Для активных и завершенных раундов показываем топ игроков
    if (currentStatus === RoundStatus.ACTIVE || currentStatus === RoundStatus.FINISHED) {
      const topTaps = await prisma.tap.findMany({
        where: { roundId },
        orderBy: { score: 'desc' },
        take: 10,
        include: { user: true },
      });

      if (topTaps.length > 0) {
        roundInfo.topPlayers = topTaps.map(tap => ({
          username: tap.user.username,
          score: tap.score,
        }));

        // Победитель - это первый в топе (только для завершенных)
        if (currentStatus === RoundStatus.FINISHED) {
          roundInfo.winner = {
            username: topTaps[0].user.username,
            score: topTaps[0].score,
          };
        }
      }
    }

    if (userId) {
      const tap = await prisma.tap.findUnique({
        where: {
          userId_roundId: {
            userId,
            roundId,
          },
        },
      });
      roundInfo.myScore = tap?.score ?? 0;
    }

    return roundInfo;
  }
}

