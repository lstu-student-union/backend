import { prisma } from "../../prisma";

export class RatingService {
    static getReportPeriods(date: Date) {
        const month = date.getMonth(); // 0 - январь, 11 - декабрь
        const year = date.getFullYear();

        // Период A: Февраль (1) — Июль (6)
        if (month >= 1 && month <= 6) {
            return {
                report_period: {
                    start: new Date(year, 1, 1),
                    end: new Date(year, 6, 31),
                },
                prev_period: {
                    start: new Date(year - 1, 7, 1),
                    end: new Date(year, 0, 31),
                }
            };
        }

        const isJanuary = month === 0;
        const reportStartYear = isJanuary ? year - 1 : year;
        const reportEndYear = isJanuary ? year : year + 1;

        return {
            report_period: {
                start: new Date(reportStartYear, 7, 1),
                end: new Date(reportEndYear, 0, 31),
            },
            prev_period: {
                start: new Date(reportStartYear - 1, 1, 1),
                end: new Date(reportStartYear - 1, 6, 31),
            }
        };
    }

    static async calculate(
        profile_id: number,
        report_periods: ReturnType<typeof RatingService.getReportPeriods> = RatingService.getReportPeriods(new Date())
    ) {
        const { report_period, prev_period } = report_periods;

        // 1. Извлекаем активности студента, затрагивающие отчетный и предыдущий периоды
        const activities = await prisma.activity.findMany({
            where: {
                profile_id,
                OR: [
                    {
                        event_attendance: {
                            event: {
                                event_start_date: {
                                    gte: prev_period.start,
                                    lte: report_period.end,
                                },
                            },
                        },
                    },
                    {
                        event_organization: {
                            approved_roles: {
                                event: {
                                    event_start_date: {
                                        gte: prev_period.start,
                                        lte: report_period.end,
                                    },
                                },
                            },
                        },
                    },
                    {
                        position_holding: {
                            position_holding_start_date: {
                                lte: report_period.end,
                            },
                            OR: [
                                { position_holding_end_date: null },
                                { position_holding_end_date: { gte: prev_period.start } },
                            ],
                        },
                    },
                ],
            },
            include: {
                event_attendance: {
                    include: {
                        event: true,
                    },
                },
                event_organization: {
                    include: {
                        approved_roles: {
                            include: {
                                event: true,
                                organizer_role: true,
                            },
                        },
                        // Оценки, полученные этим студентом от других участников мероприятия
                        raiting_line_raiting_line_evaluated_idToevent_organization: {
                            include: {
                                evaluator: {
                                    include: {
                                        approved_roles: {
                                            include: {
                                                organizer_role: {
                                                    include: {
                                                        role_level: true,
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                position_holding: true,
                point_accrual: true
            },
        });

        let totalPoints = 0;

        for (const act of activities) {
            let activityDate: Date;
            let type: 'attendance' | 'organization' | 'position';
            let basePoints = 0;
            let finalPoints = 0;

            if (act.event_attendance) {
                activityDate = act.event_attendance.event.event_start_date;
                type = 'attendance';
            } else if (act.event_organization) {
                activityDate = act.event_organization.approved_roles.event.event_start_date;
                type = 'organization';
            } else if (act.position_holding) {
                activityDate = act.position_holding.position_holding_start_date;
                type = 'position';
            } else {
                continue;
            }

            const isReportSem = activityDate >= report_period.start && activityDate <= report_period.end;
            const isPrevSem = activityDate >= prev_period.start && activityDate <= prev_period.end;

            if (!isReportSem && !isPrevSem) {
                continue; // Пропускаем активность, если она выходит за рамки двух последних периодов
            }

            // Поиск записи о начислении баллов для данной активности
            const accrual = act.point_accrual.find(p => p.profile_id === profile_id) || act.point_accrual[0];
            if (accrual) {
                basePoints = Number(
                    isReportSem
                        ? accrual.points_report_sem
                        : accrual.points_prev_sem
                );
            }

            // Расчет для посещения мероприятий
            if (type === 'attendance') {
                finalPoints = basePoints;
            }

            // Расчет для должностей
            else if (type === 'position') {
                finalPoints = basePoints;
            }

            // Расчет для организации мероприятий с использованием формулы коэффициента
            else if (type === 'organization' && act.event_organization) {
                // Сбор и обсчет оценок от других членов оргкомитета
                const ratingLines = act.event_organization.raiting_line_raiting_line_evaluated_idToevent_organization;

                let weightedScoreSum = 0;
                let weightSum = 0;

                for (const line of ratingLines) {
                    const score = Number(line.raiting_line_actual ?? line.raiting_line_proposed ?? 0);
                    const weight = line.evaluator?.approved_roles?.organizer_role?.role_level?.role_weight ?? 1;

                    weightedScoreSum += score * weight;
                    weightSum += weight;
                }

                // В случае отсутствия оценок или нулевого суммарного веса, коэффициент принимается за 1.0
                const coefficient = weightSum > 0 ? weightedScoreSum / weightSum : 1.0;

                // Умножаем на базовый балл и округляем в большую сторону
                finalPoints = Math.ceil(basePoints * coefficient);
            }

            totalPoints += finalPoints;
        }

        return totalPoints;
    }

    static async getDetailedStatistics(
        profile_id: number,
        report_periods: ReturnType<typeof RatingService.getReportPeriods> = RatingService.getReportPeriods(new Date())
    ) {
        const { report_period, prev_period } = report_periods;

        const activities = await prisma.activity.findMany({
            where: {
                profile_id,
                OR: [
                    {
                        event_attendance: {
                            event: {
                                event_start_date: {
                                    gte: prev_period.start,
                                    lte: report_period.end,
                                },
                            },
                        },
                    },
                    {
                        event_organization: {
                            approved_roles: {
                                event: {
                                    event_start_date: {
                                        gte: prev_period.start,
                                        lte: report_period.end,
                                    },
                                },
                            },
                        },
                    },
                    {
                        position_holding: {
                            position_holding_start_date: {
                                lte: report_period.end,
                            },
                            OR: [
                                { position_holding_end_date: null },
                                { position_holding_end_date: { gte: prev_period.start } },
                            ],
                        },
                    },
                ],
            },
            include: {
                event_attendance: {
                    include: {
                        event: {
                            include: {
                                event_level: true,
                            },
                        },
                    },
                },
                event_organization: {
                    include: {
                        approved_roles: {
                            include: {
                                event: {
                                    include: {
                                        event_level: true,
                                    },
                                },
                                organizer_role: {
                                    include: {
                                        role_level: true,
                                    },
                                },
                            },
                        },
                        raiting_line_raiting_line_evaluated_idToevent_organization: {
                            include: {
                                evaluator: {
                                    include: {
                                        approved_roles: {
                                            include: {
                                                organizer_role: {
                                                    include: {
                                                        role_level: true,
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                position_holding: {
                    include: {
                        position: {
                            include: {
                                position_level: true,
                            },
                        },
                    },
                },
                point_accrual: true,
            },
        });

        const report_period_items: {
            category: string;
            subcategory: string | null;
            itemName: string;
            points: number;
        }[] = [];

        const prev_period_items: {
            category: string;
            subcategory: string | null;
            itemName: string;
            points: number;
        }[] = [];

        for (const act of activities) {
            let activityDate: Date;
            let type: 'attendance' | 'organization' | 'position';
            let basePoints = 0;
            let finalPoints = 0;

            let categoryName = '';
            let subcategoryName: string | null = null;
            let itemName = '';

            if (act.event_attendance) {
                activityDate = act.event_attendance.event.event_start_date;
                type = 'attendance';
                categoryName = '8. Участники мероприятий';
                subcategoryName = act.event_attendance.event.event_level.event_level_name;
                itemName = act.event_attendance.event.event_name;
            } else if (act.event_organization) {
                activityDate = act.event_organization.approved_roles.event.event_start_date;
                type = 'organization';
                categoryName = act.event_organization.approved_roles.organizer_role.role_level.role_level_name;
                subcategoryName = act.event_organization.approved_roles.event.event_level.event_level_name;
                itemName = act.event_organization.approved_roles.event.event_name;
            } else if (act.position_holding) {
                activityDate = act.position_holding.position_holding_start_date;
                type = 'position';
                categoryName = act.position_holding.position.position_level.position_level_name;
                subcategoryName = null;
                itemName = act.position_holding.position.position_name;
            } else {
                continue;
            }

            const isReportSem = activityDate >= report_period.start && activityDate <= report_period.end;
            const isPrevSem = activityDate >= prev_period.start && activityDate <= prev_period.end;

            if (!isReportSem && !isPrevSem) {
                continue;
            }

            const accrual = act.point_accrual.find(p => p.profile_id === profile_id) || act.point_accrual[0];
            if (accrual) {
                basePoints = Number(
                    isReportSem
                        ? accrual.points_report_sem
                        : accrual.points_prev_sem
                );
            }

            if (type === 'attendance') {
                finalPoints = basePoints;
            } else if (type === 'position') {
                finalPoints = basePoints;
            } else if (type === 'organization' && act.event_organization) {
                const ratingLines = act.event_organization.raiting_line_raiting_line_evaluated_idToevent_organization;

                let weightedScoreSum = 0;
                let weightSum = 0;

                for (const line of ratingLines) {
                    const score = Number(line.raiting_line_actual ?? line.raiting_line_proposed ?? 0);
                    const weight = line.evaluator?.approved_roles?.organizer_role?.role_level?.role_weight ?? 1;

                    weightedScoreSum += score * weight;
                    weightSum += weight;
                }

                const coefficient = weightSum > 0 ? weightedScoreSum / weightSum : 1.0;
                finalPoints = Math.ceil(basePoints * coefficient);
            }

            const item = {
                category: categoryName,
                subcategory: subcategoryName,
                itemName,
                points: finalPoints,
            };

            if (isReportSem) {
                report_period_items.push(item);
            } else {
                prev_period_items.push(item);
            }
        }

        return {
            report_period: report_period_items,
            prev_period: prev_period_items,
        };
    }
}