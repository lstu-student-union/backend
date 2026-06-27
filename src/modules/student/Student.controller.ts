import { RequestHandler } from "express";
import { CreateStudentDto } from "./dtos/create-student.dto";
import { StudentService } from "./Student.service";
import { StatusCodes } from "http-status-codes";
import { UpdateStudentDto } from "./dtos/update-student.dto";
import { GetStudentsQueryDto } from "./dtos/get-students-query.dto";
import Exceljs from "exceljs";
import { RatingService } from "../raiting/rating.service";
import { prisma } from "../../prisma";

interface GroupedCategory {
    categoryName: string;
    subcategories: {
        subcategoryName: string | null;
        items: { itemName: string; points: number }[];
    }[];
}

function groupPeriodActivities(
    activities: { category: string; subcategory: string | null; itemName: string; points: number }[]
): GroupedCategory[] {
    const categoryMap = new Map<string, Map<string | null, { itemName: string; points: number }[]>>();

    for (const act of activities) {
        if (!categoryMap.has(act.category)) {
            categoryMap.set(act.category, new Map());
        }
        const subMap = categoryMap.get(act.category)!;
        if (!subMap.has(act.subcategory)) {
            subMap.set(act.subcategory, []);
        }
        subMap.get(act.subcategory)!.push({ itemName: act.itemName, points: act.points });
    }

    const grouped: GroupedCategory[] = [];
    const sortedCategories = Array.from(categoryMap.keys()).sort();

    for (const catName of sortedCategories) {
        const subMap = categoryMap.get(catName)!;
        const subcategories: { subcategoryName: string | null; items: { itemName: string; points: number }[] }[] = [];

        const sortedSubs = Array.from(subMap.keys()).sort((a, b) => {
            if (a === null) return -1;
            if (b === null) return 1;
            return a.localeCompare(b);
        });

        for (const subName of sortedSubs) {
            subcategories.push({
                subcategoryName: subName,
                items: subMap.get(subName)!,
            });
        }

        grouped.push({
            categoryName: catName,
            subcategories,
        });
    }

    return grouped;
}

export class StudentController {
    static create: RequestHandler<{}, any, CreateStudentDto> = async (
        { body }, res
    ) => {
        const created = await StudentService.create(body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{student_id: string}, any, UpdateStudentDto> = async (
        { params, body }, res
    ) => {
        const updated = await StudentService.update(+params.student_id, body);
        return res.status(StatusCodes.OK).send(updated);
    }

    static toggleAdmin: RequestHandler<{ student_id: string}> = async (
        { params },
        res
    ) => {
        const student = await StudentService.toggleAdmin(+params.student_id);
        return res.status(StatusCodes.OK).send(student);
    }

    static getAll: RequestHandler<{}, any, any, GetStudentsQueryDto> = async (
        { query },
        res
    ) => {
        const students = await StudentService.getAll(query);
        return res.status(StatusCodes.OK).send(students);
    }

    static exportPersonalExcel: RequestHandler<{ student_id: string }> = async (
        { params }, res
    ) => {
        try {
            const studentId = Number(params.student_id);
            const student = await prisma.student.findUnique({
                where: { profile_id: studentId },
                include: { institute: true }
            });

            if (!student) {
                return res.status(StatusCodes.NOT_FOUND).json({ message: 'Студент не найден' });
            }

            const detailedStats = await RatingService.getDetailedStatistics(studentId);

            const workbook = new Exceljs.Workbook();
            const sheet = workbook.addWorksheet('Рейтинг студента');

            sheet.columns = [
                { header: '№ п/п', width: 8 },
                { header: 'ФИО', width: 40 },
                { header: 'Основания (критерии)', width: 80 },
                { header: 'Баллы', width: 15 },
            ];

            // Настройка заголовка таблицы
            sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            sheet.getRow(1).alignment = { horizontal: 'center', vertical: 'middle' };
            sheet.getRow(1).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF2F5597' }
            };

            const fullName = `${student.student_last_name} ${student.student_first_name} ${student.student_middle_name || ''}`.trim();
            let currentRow = 2;

            // Заполнение строки с ФИО и шапкой "Отчетный период"
            sheet.getCell(`A${currentRow}`).value = 1;
            sheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };

            sheet.getCell(`B${currentRow}`).value = fullName;
            sheet.getCell(`B${currentRow}`).font = { bold: true, italic: true };
            sheet.getCell(`B${currentRow}`).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFD9E1F2' }
            };
            sheet.getCell(`B${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };

            sheet.mergeCells(`C${currentRow}:D${currentRow}`);
            const reportPeriodCell = sheet.getCell(`C${currentRow}`);
            reportPeriodCell.value = 'Отчетный период';
            reportPeriodCell.font = { bold: true };
            reportPeriodCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFC000' } // Золотой
            };
            reportPeriodCell.alignment = { horizontal: 'center', vertical: 'middle' };
            sheet.getCell(`D${currentRow}`).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFC000' }
            };

            let totalPoints = 0;

            const writePeriodGroup = (grouped: GroupedCategory[]) => {
                for (const cat of grouped) {
                    currentRow++;
                    sheet.mergeCells(`C${currentRow}:D${currentRow}`);
                    const catCell = sheet.getCell(`C${currentRow}`);
                    catCell.value = cat.categoryName;
                    catCell.font = { bold: true };
                    catCell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFD966' } // Светло-желтый
                    };
                    catCell.alignment = { horizontal: 'center', vertical: 'middle' };
                    sheet.getCell(`D${currentRow}`).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFD966' }
                    };

                    for (const sub of cat.subcategories) {
                        if (sub.subcategoryName) {
                            currentRow++;
                            sheet.mergeCells(`C${currentRow}:D${currentRow}`);
                            const subCell = sheet.getCell(`C${currentRow}`);
                            subCell.value = sub.subcategoryName;
                            subCell.font = { italic: true };
                            subCell.fill = {
                                type: 'pattern',
                                pattern: 'solid',
                                fgColor: { argb: 'FFBDD7EE' } // Мягкий синий
                            };
                            subCell.alignment = { horizontal: 'center', vertical: 'middle' };
                            sheet.getCell(`D${currentRow}`).fill = {
                                type: 'pattern',
                                pattern: 'solid',
                                fgColor: { argb: 'FFBDD7EE' }
                            };
                        }

                        for (const item of sub.items) {
                            currentRow++;
                            sheet.getCell(`C${currentRow}`).value = item.itemName;
                            sheet.getCell(`C${currentRow}`).alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
                            sheet.getCell(`D${currentRow}`).value = item.points;
                            sheet.getCell(`D${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
                            totalPoints += item.points;
                        }
                    }
                }
            };

            // Записываем активности отчетного периода
            const reportGrouped = groupPeriodActivities(detailedStats.report_period);
            writePeriodGroup(reportGrouped);

            // Переход к "Предыдущему периоду"
            currentRow++;
            sheet.mergeCells(`C${currentRow}:D${currentRow}`);
            const prevPeriodCell = sheet.getCell(`C${currentRow}`);
            prevPeriodCell.value = 'Предыдущий период';
            prevPeriodCell.font = { bold: true };
            prevPeriodCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFC000' }
            };
            prevPeriodCell.alignment = { horizontal: 'center', vertical: 'middle' };
            sheet.getCell(`D${currentRow}`).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFC000' }
            };

            // Записываем активности предыдущего периода
            const prevGrouped = groupPeriodActivities(detailedStats.prev_period);
            writePeriodGroup(prevGrouped);

            // Итоговая строка
            currentRow++;
            sheet.mergeCells(`A${currentRow}:C${currentRow}`);
            const itogCell = sheet.getCell(`A${currentRow}`);
            itogCell.value = 'ИТОГ';
            itogCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            itogCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF2F5597' }
            };
            itogCell.alignment = { horizontal: 'center', vertical: 'middle' };
            sheet.getCell(`B${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5597' } };
            sheet.getCell(`C${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5597' } };

            const totalCell = sheet.getCell(`D${currentRow}`);
            totalCell.value = totalPoints;
            totalCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            totalCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF2F5597' }
            };
            totalCell.alignment = { horizontal: 'center', vertical: 'middle' };

            // Применение тонких границ и высоты строк для всей сетки
            const thinBorder: Exceljs.Borders = {
                top: { style: 'thin', color: { argb: 'FFBFBFBF' } },
                left: { style: 'thin', color: { argb: 'FFBFBFBF' } },
                bottom: { style: 'thin', color: { argb: 'FFBFBFBF' } },
                right: { style: 'thin', color: { argb: 'FFBFBFBF' } },
            };

            sheet.getRow(1).height = 24;
            for (let r = 2; r <= currentRow; r++) {
                const row = sheet.getRow(r);
                row.height = 20;
                for (let c = 1; c <= 4; c++) {
                    row.getCell(c).border = thinBorder;
                }
            }

            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );

            res.setHeader(
                'Content-Disposition',
                `attachment; filename*=UTF-8''${encodeURIComponent(`rating_${student.student_last_name}_${student.student_first_name}.xlsx`)}`
            );

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Ошибка экспорта личной статистики Excel:', error);
            res.status(500).json({ message: 'Ошибка при генерации личного отчета' });
        }
    }

    static exportExcel: RequestHandler = async (
        req, res
    ) => {
        try {
            const students = await StudentService.getForExcel();

            const workbook = new Exceljs.Workbook();

            const setupSheetColumns = (sheet: Exceljs.Worksheet) => {
                sheet.columns = [
                    { header: 'ID Профиля', key: 'profile_id', width: 12 },
                    { header: 'ФИО Студента', key: 'full_name', width: 40 },
                    { header: 'Рейтинг', key: 'rating', width: 15 },
                    { header: 'Институт', key: 'institute', width: 25 },
                    { header: 'Направление', key: 'direction', width: 20 },
                    { header: 'Email', key: 'email', width: 25 },
                ];

                sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
                sheet.getRow(1).fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF2F5597' }
                };
            };

            const mainSheet = workbook.addWorksheet('Общий список');
            setupSheetColumns(mainSheet);

            const instituteSheets: Record<string, Exceljs.Worksheet> = {};

            students.forEach((student) => {
                const rowData = {
                    profile_id: student.profile_id,
                    full_name: `${student.student_last_name} ${student.student_first_name} ${student.student_middle_name || ''}`.trim(),
                    institute: student.institute.institute_short_name,
                    direction: student.student_direction,
                    email: student.student_profile?.profile_mail || '',
                    rating: student.rating,
                };

                mainSheet.addRow(rowData);

                const instShortName = student.institute.institute_short_name;
                if (!instituteSheets[instShortName]) {
                    const validSheetName = instShortName.substring(0, 31);
                    instituteSheets[instShortName] = workbook.addWorksheet(validSheetName);
                    setupSheetColumns(instituteSheets[instShortName]);
                }
                instituteSheets[instShortName].addRow(rowData);
            });

            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );

            const now = new Date();
            res.setHeader(
                'Content-Disposition',
                `attachment; filename="students_${
                    now.toISOString().split('T')[0]
                }_${
                    now.toTimeString().split(' ')[0]
                }.xlsx"`
            );

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Ошибка экспорта Excel:', error);
            res.status(500).json({ message: 'Ошибка при генерации отчета' });
        }
    }
}