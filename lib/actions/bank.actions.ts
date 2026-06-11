"use server";

import {
  ACHClass,
  CountryCode,
  TransferAuthorizationCreateRequest,
  TransferCreateRequest,
  TransferNetwork,
  TransferType,
} from "plaid";

import { plaidClient } from "../plaid";
import { parseStringify } from "../utils";

import { getTransactionsByBankId } from "./transaction.actions";
import { getBanks, getBank } from "./user.actions";

// Get multiple bank accounts
export const getAccounts = async ({ userId }: getAccountsProps) => {
  if (userId === "mock_user_123") {
    const mockAccounts = [
      {
        id: "account_1",
        availableBalance: 4520.50,
        currentBalance: 5000.00,
        institutionId: "ins_1",
        name: "Chase Savings",
        officialName: "Chase Savings Account",
        mask: "1234",
        type: "depository",
        subtype: "savings",
        appwriteItemId: "bank_1",
        shareableId: "share_1",
      },
      {
        id: "account_2",
        availableBalance: 12580.75,
        currentBalance: 13000.00,
        institutionId: "ins_2",
        name: "Bank of America Checking",
        officialName: "Bank of America Checking Account",
        mask: "5678",
        type: "depository",
        subtype: "checking",
        appwriteItemId: "bank_2",
        shareableId: "share_2",
      }
    ];
    const totalBanks = mockAccounts.length;
    const totalCurrentBalance = mockAccounts.reduce((total, account) => {
      return total + account.currentBalance;
    }, 0);
    return parseStringify({ data: mockAccounts, totalBanks, totalCurrentBalance });
  }

  try {
    // get banks from db
    const banks = await getBanks({ userId });

    const accounts = await Promise.all(
      banks?.map(async (bank: Bank) => {
        // get each account info from plaid
        const accountsResponse = await plaidClient.accountsGet({
          access_token: bank.accessToken,
        });
        const accountData = accountsResponse.data.accounts[0];

        // get institution info from plaid
        const institution = await getInstitution({
          institutionId: accountsResponse.data.item.institution_id!,
        });

        const account = {
          id: accountData.account_id,
          availableBalance: accountData.balances.available!,
          currentBalance: accountData.balances.current!,
          institutionId: institution.institution_id,
          name: accountData.name,
          officialName: accountData.official_name,
          mask: accountData.mask!,
          type: accountData.type as string,
          subtype: accountData.subtype! as string,
          appwriteItemId: bank.$id,
          sharaebleId: bank.shareableId,
        };

        return account;
      })
    );

    const totalBanks = accounts.length;
    const totalCurrentBalance = accounts.reduce((total, account) => {
      return total + account.currentBalance;
    }, 0);

    return parseStringify({ data: accounts, totalBanks, totalCurrentBalance });
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};

// Get one bank account
export const getAccount = async ({ appwriteItemId }: getAccountProps) => {
  if (appwriteItemId === "bank_1" || appwriteItemId === "bank_2") {
    const isBank1 = appwriteItemId === "bank_1";
    const mockAccount = {
      id: isBank1 ? "account_1" : "account_2",
      availableBalance: isBank1 ? 4520.50 : 12580.75,
      currentBalance: isBank1 ? 5000.00 : 13000.00,
      institutionId: isBank1 ? "ins_1" : "ins_2",
      name: isBank1 ? "Chase Savings" : "Bank of America Checking",
      officialName: isBank1 ? "Chase Savings Account" : "Bank of America Checking Account",
      mask: isBank1 ? "1234" : "5678",
      type: "depository",
      subtype: isBank1 ? "savings" : "checking",
      appwriteItemId,
    };
    const mockTransactions = [
      {
        id: "t_1",
        name: "Spotify Premium",
        amount: 14.99,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2).toISOString(),
        paymentChannel: "online",
        category: "Entertainment",
        type: "debit",
      },
      {
        id: "t_2",
        name: "Monthly Salary Pay",
        amount: 2500.00,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 5).toISOString(),
        paymentChannel: "ach",
        category: "Income",
        type: "credit",
      },
      {
        id: "t_3",
        name: "Starbucks Coffee",
        amount: 6.75,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 1).toISOString(),
        paymentChannel: "in store",
        category: "Food",
        type: "debit",
      }
    ];
    return parseStringify({
      data: mockAccount,
      transactions: mockTransactions,
    });
  }

  try {
    // get bank from db
    const bank = await getBank({ documentId: appwriteItemId });

    // get account info from plaid
    const accountsResponse = await plaidClient.accountsGet({
      access_token: bank.accessToken,
    });
    const accountData = accountsResponse.data.accounts[0];

    // get transfer transactions from appwrite
    const transferTransactionsData = await getTransactionsByBankId({
      bankId: bank.$id,
    });

    const transferTransactions = transferTransactionsData.documents.map(
      (transferData: Transaction) => ({
        id: transferData.$id,
        name: transferData.name!,
        amount: transferData.amount!,
        date: transferData.$createdAt,
        paymentChannel: transferData.channel,
        category: transferData.category,
        type: transferData.senderBankId === bank.$id ? "debit" : "credit",
      })
    );

    // get institution info from plaid
    const institution = await getInstitution({
      institutionId: accountsResponse.data.item.institution_id!,
    });

    const transactions = await getTransactions({
      accessToken: bank?.accessToken,
    });

    const account = {
      id: accountData.account_id,
      availableBalance: accountData.balances.available!,
      currentBalance: accountData.balances.current!,
      institutionId: institution.institution_id,
      name: accountData.name,
      officialName: accountData.official_name,
      mask: accountData.mask!,
      type: accountData.type as string,
      subtype: accountData.subtype! as string,
      appwriteItemId: bank.$id,
    };

    // sort transactions by date such that the most recent transaction is first
      const allTransactions = [...transactions, ...transferTransactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return parseStringify({
      data: account,
      transactions: allTransactions,
    });
  } catch (error) {
    console.error("An error occurred while getting the account:", error);
  }
};

// Get bank info
export const getInstitution = async ({
  institutionId,
}: getInstitutionProps) => {
  try {
    const institutionResponse = await plaidClient.institutionsGetById({
      institution_id: institutionId,
      country_codes: ["US"] as CountryCode[],
    });

    const intitution = institutionResponse.data.institution;

    return parseStringify(intitution);
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};

// Get transactions
export const getTransactions = async ({
  accessToken,
}: getTransactionsProps) => {
  let hasMore = true;
  let transactions: any = [];

  try {
    // Iterate through each page of new transaction updates for item
    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token: accessToken,
      });

      const data = response.data;

      transactions = response.data.added.map((transaction) => ({
        id: transaction.transaction_id,
        name: transaction.name,
        paymentChannel: transaction.payment_channel,
        type: transaction.payment_channel,
        accountId: transaction.account_id,
        amount: transaction.amount,
        pending: transaction.pending,
        category: transaction.category ? transaction.category[0] : "",
        date: transaction.date,
        image: transaction.logo_url,
      }));

      hasMore = data.has_more;
    }

    return parseStringify(transactions);
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
  }
};