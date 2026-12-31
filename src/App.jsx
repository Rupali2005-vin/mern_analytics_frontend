
import React, { useState, useCallback, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

import Header from "./components/Header";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);

    // GET TRANSACTIONS FROM MONGODB
    const fetchTransactions = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/transactions/get`
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Failed to fetch transactions"
                );
            }

            const formattedData = (result.data || []).map(item => ({
                ...item,
                id: item._id,
                details: item.title,
                amount: Number(item.amount)
            }));

            setTransactions(formattedData);

            return true;

        } catch (error) {
            console.error("FETCH ERROR:", error);
            toast.error(error.message || "Unable to load transactions");
            throw error;

        } finally {
            setLoading(false);
        }
    }, []);

    // LOAD DATA WHEN PAGE OPENS
    useEffect(() => {
        if (!API_URL) {
            toast.error("VITE_API_URL is missing");
            return;
        }

        fetchTransactions().catch(() => {});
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
            const response = await fetch(
                `${API_URL}/transactions/create`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        title: newTransaction.details,
                        amount: Number(newTransaction.amount),
                        type: newTransaction.type,
                        category: newTransaction.category
                    })
                }
            );

            const result = await response.json();

            console.log("ADD RESPONSE:", result);

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Transaction creation failed"
                );
            }

            // Reload saved data
            await fetchTransactions();

            toast.success("Transaction Added Successfully!");

            return true;

        } catch (error) {
            console.error("ADD TRANSACTION ERROR:", error);
            toast.error(error.message || "Unable to add transaction");

            throw error;
        }
    }, [fetchTransactions]);

    // DELETE TRANSACTION
    const deleteTransaction = useCallback(async (id) => {
        try {
            const response = await fetch(
                `${API_URL}/transactions/delete/${id}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Delete failed"
                );
            }

            await fetchTransactions();

            toast.success("Transaction Deleted Successfully!");

        } catch (error) {
            console.error("DELETE ERROR:", error);
            toast.error(error.message || "Unable to delete transaction");
        }
    }, [fetchTransactions]);

    // EDIT TRANSACTION
    const editTransaction = useCallback(() => {
        toast.error("Edit API is not connected yet");
    }, []);

    return (
        <>
            <Toaster position="top-right" />

            <div className="container">

                <Header />

                {/* DASHBOARD */}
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

                {/* TRANSACTION FORM */}
                <TransactionForm
                    onAddTransaction={addTransaction}
                />

                {/* TRANSACTION LIST */}
                {loading ? (
                    <p>Loading transactions...</p>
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
