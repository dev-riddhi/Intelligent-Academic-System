import { FeePayment } from "../../../models/fee-payment.model";

export const FINE_RATE_PER_DAY = 50;

export interface UpcomingFeeItem {
  id: string | null;
  transactionId: string | null;
  semester: number | null;
  amount: number;
  lastDate: string | null;
  overdueDays: number;
  finePerDay: number;
  fine: number;
  totalPayable: number;
  status: "PENDING";
  remarks: string | null;
}

export interface StudentTuitionSummary {
  programName: string | null;
  programCode: string | null;
  totalProgramAmount: number;
  totalPaidAmount: number;
  remainingProgramAmount: number;
  currentSemester: number;
  currentSemesterStatus: "DUE" | "COMPLETED";
  fineRatePerDay: number;
  totalFine: number;
  upcomingFees: UpcomingFeeItem[];
  upcomingSemesterPayment: UpcomingFeeItem | null;
}

export function calculateOverdueDays(
  dueDateStr?: string | null,
  now: Date = new Date()
): number {
  if (!dueDateStr) return 0;

  const parts = dueDateStr.split("-").map((p) => Number(p));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return 0;
  }

  const [year, month, day] = parts;
  const dueUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  if (todayUtc <= dueUtc) {
    return 0;
  }

  return Math.floor((todayUtc - dueUtc) / 86_400_000);
}

interface FeePaymentWithRefs extends FeePayment {
  semesterRef?: { number?: number } | null;
}

function resolvePaymentSemester(p: FeePaymentWithRefs): number | null {
  return p.semester ?? p.semesterRef?.number ?? null;
}

interface EnrollmentLike {
  status?: string;
  academicYearId?: string;
  semesterId?: string | null;
  program?: {
    name?: string;
    code?: string;
    durationYears?: number;
    totalFee?: string | number | null;
    semesterFee?: string | number | null;
  } | null;
  semester?: {
    number?: number;
  } | null;
  class?: {
    semester?: number;
    semesterId?: string | null;
    semesterRef?: {
      number?: number;
    } | null;
  } | null;
}

export function computeStudentTuitionSummary(
  enrollments: EnrollmentLike[] | undefined,
  payments: FeePaymentWithRefs[],
  now: Date = new Date()
): StudentTuitionSummary {
  const activeEnrollment =
    enrollments?.find((e) => e.status === "ACTIVE") || enrollments?.[0] || null;
  const program = activeEnrollment?.program ?? null;

  const durationYears = Number(program?.durationYears ?? 0);
  const totalSemesters = durationYears > 0 ? durationYears * 2 : 0;
  const currentSemester = Number(
    activeEnrollment?.semester?.number ??
      activeEnrollment?.class?.semesterRef?.number ??
      activeEnrollment?.class?.semester ??
      1
  );

  const semesterFee = Number(program?.semesterFee ?? 0);
  const rawTotalFee = Number(program?.totalFee ?? 0);
  const totalProgramAmount = Number(
    (rawTotalFee > 0 ? rawTotalFee : semesterFee * totalSemesters).toFixed(2)
  );

  const completedPayments = payments.filter((p) => p.status === "COMPLETED");
  const totalPaidAmount = Number(
    completedPayments.reduce((sum, p) => sum + Number(p.amount), 0).toFixed(2)
  );
  const remainingProgramAmount = Number(
    Math.max(0, totalProgramAmount - totalPaidAmount).toFixed(2)
  );

  const pendingPayments = payments
    .filter((p) => p.status === "PENDING")
    .sort((a, b) => {
      if (a.dueDate && b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return (
        (resolvePaymentSemester(a) ?? Number.MAX_SAFE_INTEGER) -
        (resolvePaymentSemester(b) ?? Number.MAX_SAFE_INTEGER)
      );
    });

  const upcomingFees: UpcomingFeeItem[] = pendingPayments.map((p) => {
    const amount = Number(Number(p.amount).toFixed(2));
    const overdueDays = calculateOverdueDays(p.dueDate, now);
    const fine = Number((overdueDays * FINE_RATE_PER_DAY).toFixed(2));
    return {
      id: p.id,
      transactionId: p.transactionId,
      semester: resolvePaymentSemester(p),
      amount,
      lastDate: p.dueDate ?? null,
      overdueDays,
      finePerDay: FINE_RATE_PER_DAY,
      fine,
      totalPayable: Number((amount + fine).toFixed(2)),
      status: "PENDING",
      remarks: p.remarks ?? null,
    };
  });

  const paidForCurrentSemester = completedPayments
    .filter((p) => resolvePaymentSemester(p) === currentSemester)
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const hasPendingForCurrent = pendingPayments.some(
    (p) => resolvePaymentSemester(p) === currentSemester
  );
  const hasExplicitCurrentPaid = completedPayments.some(
    (p) => resolvePaymentSemester(p) === currentSemester && Number(p.amount) > 0
  );

  let currentSemesterStatus: "DUE" | "COMPLETED" = "COMPLETED";
  if (hasPendingForCurrent) {
    currentSemesterStatus = "DUE";
  } else if (semesterFee > 0) {
    currentSemesterStatus =
      paidForCurrentSemester >= semesterFee ? "COMPLETED" : "DUE";
  } else if (hasExplicitCurrentPaid) {
    currentSemesterStatus = "COMPLETED";
  } else if (pendingPayments.some((p) => resolvePaymentSemester(p) === null)) {
    currentSemesterStatus = "DUE";
  } else if (totalProgramAmount > 0 && remainingProgramAmount > 0) {
    currentSemesterStatus = "DUE";
  }

  // Synthesize next semester installment when program defines semesterFee
  // and no explicit PENDING row exists for that semester yet.
  if (semesterFee > 0 && remainingProgramAmount > 0) {
    const candidateSemester =
      currentSemesterStatus === "DUE"
        ? currentSemester
        : totalSemesters === 0 || currentSemester < totalSemesters
          ? currentSemester + 1
          : null;

    if (
      candidateSemester !== null &&
      !upcomingFees.some((f) => f.semester === candidateSemester) &&
      completedPayments
        .filter((p) => resolvePaymentSemester(p) === candidateSemester)
        .reduce((s, p) => s + Number(p.amount), 0) < semesterFee
    ) {
      const installmentAmount = Number(
        Math.min(semesterFee, remainingProgramAmount).toFixed(2)
      );
      if (installmentAmount > 0) {
        upcomingFees.push({
          id: null,
          transactionId: null,
          semester: candidateSemester,
          amount: installmentAmount,
          lastDate: null,
          overdueDays: 0,
          finePerDay: FINE_RATE_PER_DAY,
          fine: 0,
          totalPayable: installmentAmount,
          status: "PENDING",
          remarks: `Semester ${candidateSemester} Tuition Fee`,
        });
      }
    }
  }

  const totalFine = Number(
    upcomingFees.reduce((sum, f) => sum + f.fine, 0).toFixed(2)
  );

  return {
    programName: program?.name ?? null,
    programCode: program?.code ?? null,
    totalProgramAmount,
    totalPaidAmount,
    remainingProgramAmount,
    currentSemester,
    currentSemesterStatus,
    fineRatePerDay: FINE_RATE_PER_DAY,
    totalFine,
    upcomingFees,
    upcomingSemesterPayment: upcomingFees[0] ?? null,
  };
}
