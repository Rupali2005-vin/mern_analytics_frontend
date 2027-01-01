
import React, { useState, useCallback, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";

import Header from "./components/Header";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";

const API = "https://mern-analytics-backend-pofh.vercel.app/transactions";

function App() {

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);

    // GET TRANSACTIONS FROM DATABASE
    const fetchTransactions = useCallback(async () => {
        try {
            setLoading(true);

            const response = await axios.get(`${API}/get`);

            if (response.data.success) {
                setTransactions(response.data.data);
            }

        } catch (error) {
            console.error("GET ERROR:", error);
            toast.error("Unable to fetch transactions!");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // DASHBOARD CALCULATIONS
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const netBalance = totalIncome - totalExpense;

    // ADD TRANSACTION
    const addTransaction = useCallback(async (newTransaction) => {
        try {
            const response = await axios.post(`${API}/create`, {
                title: newTransaction.details,
                amount: Number(newTransaction.amount),
                type: newTransaction.type,
                category: newTransaction.category
            });

            if (response.data.success) {
                setTransactions(prev => [
                    response.data.data,
                    ...prev
                ]);

                toast.success("Transaction Added Successfully!");
                return true;
            }

            return false;

        } catch (error) {
            console.error("ADD ERROR:", error);
            toast.error(
                error.response?.data?.message || "Transaction not added!"
            );
            return false;
        }
    }, []);

    // DELETE TRANSACTION
    const deleteTransaction = useCallback(async (id) => {
        try {
            await axios.delete(`${API}/delete/${id}`);

            setTransactions(prev =>
                prev.filter(item => item._id !== id)
            );

            toast.success("Transaction Deleted Successfully!");

        } catch (error) {
            console.error("DELETE ERROR:", error);
            toast.error(
                error.response?.data?.message || "Delete failed!"
            );
        }
    }, []);

    // EDIT TRANSACTION
    const editTransaction = useCallback(async (transaction) => {

        const details = window.prompt(
            "Enter Details:",
            transaction.title
        );

        if (details === null) return;

        if (!details.trim()) {
            toast.error("Details cannot be empty!");
            return;
        }

        const amount = window.prompt(
            "Enter Amount:",
            transaction.amount
        );

        if (amount === null) return;

        if (
            !amount.trim() ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
        ) {
            toast.error("Enter valid amount!");
            return;
        }

        const category = window.prompt(
            "Enter Category:",
            transaction.category
        );

        if (category === null) return;

        if (!category.trim()) {
            toast.error("Category cannot be empty!");
            return;
        }

        try {
            const response = await axios.put(
                `${API}/update/${transaction._id}`,
                {
                    title: details.trim(),
                    amount: Number(amount),
                    type: transaction.type,
                    category: category.trim()
                }
            );

            if (response.data.success) {
                setTransactions(prev =>
                    prev.map(item =>
                        item._id === transaction._id
                            ? response.data.data
                            : item
                    )
                );

                toast.success("Transaction Updated Successfully!");
            }

        } catch (error) {
            console.error("UPDATE ERROR:", error);
            toast.error(
                error.response?.data?.message || "Update failed!"
            );
        }

    }, []);

    return (
        <>
            <Toaster position="top-right" />

            <div className="container">

                <Header />

                {/* Dashboard */}
                <div className="dashboard">

                    <h2>Dashboard</h2>

                    <div className="dashboard-cards">

                        <div className="card expense-card">
                            <p>Total Expense</p>
                            <h3>₹ {totalExpense.toFixed(2)}</h3>
                        </div>

                        <div className="card income-card">
                            <p>Total Income</p>
                            <h3>₹ {totalIncome.toFixed(2)}</h3>
                        </div>

                        <div className="card balance-card">
                            <p>Net Balance</p>
                            <h3>₹ {netBalance.toFixed(2)}</h3>
                        </div>

                    </div>
                </div>

                {/* Transaction Form */}
                <TransactionForm
                    onAddTransaction={addTransaction}
                />

                {/* Transaction List */}
                {loading ? (
                    <p className="no-data">Loading Transactions...</p>
                ) : (
                    <TransactionList
                        transactions={transactions}
                        onDelete={deleteTransaction}
                        onEdit={editTransaction}
                    />
                )}

            </div>
        </>
    );
}

export default App;
