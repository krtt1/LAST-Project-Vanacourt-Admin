"use client";

import { useEffect, useState } from "react";
import FinancialCard from "@/components/FinancialCard";
import FinancialChart from "@/components/FinancialChart";
import IncomeTable from "@/components/IncomeTable";
import ExpenseTable from "@/components/ExpenseTable";
import { getAllExpenses, getAllPayments } from "@/lib/api";
import { Payment, Expense } from "@/types/finance";

const FinancePage = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showIncomeTable, setShowIncomeTable] = useState(false);
  const [showExpenseTable, setShowExpenseTable] = useState(false);

  const fetchData = async () => {
    try {
      const allPayments = await getAllPayments();
      const allExpenses = await getAllExpenses();
      setPayments(allPayments);
      setExpenses(allExpenses);
    } catch (err) {
      console.error(err);
      setPayments([]);
      setExpenses([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ฟังก์ชันรวมรายรับเหมือน IncomeTable
  const calculateTotalIncome = (payments: Payment[]) => {
    return payments.reduce((sum, p) => {
      const roomAmount = parseFloat(p.payment_total) - (p.other_payment ? parseFloat(p.other_payment) : 0);
      const otherAmount = p.other_payment ? parseFloat(p.other_payment) : 0;
      return sum + roomAmount + otherAmount;
    }, 0);
  };

  // รวมรายจ่าย
  const calculateTotalExpense = (expenses: Expense[]) => {
    return expenses.reduce((sum, e) => sum + Number(e.expense_price), 0);
  };

  // คำนวณยอดสุทธิจากรายรับ – รายจ่าย
  const calculateNetBalance = () => {
    return calculateTotalIncome(payments) - calculateTotalExpense(expenses);
  };

  return (
    <div className="space-y-6 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FinancialCard
          title="รายรับทั้งหมด"
          amount={calculateTotalIncome(payments)}
          color="green"
        />
        <FinancialCard
          title="รายจ่ายทั้งหมด"
          amount={calculateTotalExpense(expenses)}
          color="pink"
        />
        <FinancialCard
          title="ยอดสุทธิ"
          amount={calculateNetBalance()}
          color="orange"
        />
      </div>

      <div className="h-96">
        <FinancialChart incomes={payments} expenses={expenses} />
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setShowIncomeTable(!showIncomeTable)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {showIncomeTable ? "ซ่อนตารางรายรับ" : "ดูตารางรายรับ"}
        </button>
        <button
          onClick={() => setShowExpenseTable(!showExpenseTable)}
          className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
        >
          {showExpenseTable ? "ซ่อนตารางรายจ่าย" : "ดูตารางรายจ่าย"}
        </button>
      </div>

      {showIncomeTable && (
        <IncomeTable
          payments={payments} // ส่ง payments เข้า IncomeTable
          onIncomesUpdate={fetchData}
        />
      )}
      {showExpenseTable && (
        <ExpenseTable
          expenses={expenses}
          onExpensesUpdate={fetchData}
        />
      )}
    </div>
  );
};

export default FinancePage;
