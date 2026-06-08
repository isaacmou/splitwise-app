export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Profile = {
  id: string;
  display_name: string;
  created_at: string;
};

export type Trip = {
  id: string;
  name: string;
  currency: string;
  invite_code: string;
  created_by: string;
  created_at: string;
};

export type TripMember = {
  trip_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
  profiles?: Profile | null;
};

export type Expense = {
  id: string;
  trip_id: string;
  paid_by: string;
  amount: number;
  currency: string;
  description: string;
  receipt_path: string | null;
  created_at: string;
};

export type ExpenseSplit = {
  id: string;
  expense_id: string;
  user_id: string;
  share_amount: number;
  profiles?: Profile | null;
};

export type TripWithMembers = Trip & {
  trip_members: TripMember[];
};

export type ExpenseWithSplits = Expense & {
  expense_splits: ExpenseSplit[];
};

export type Payment = {
  id: string;
  trip_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  currency: string;
  note: string;
  created_by: string;
  created_at: string;
};

export type PaymentWithProfiles = Payment & {
  from_profile?: Profile | null;
  to_profile?: Profile | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          display_name: string;
          created_at?: string;
        };
        Update: {
          display_name?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: Trip;
        Insert: {
          name: string;
          currency?: string;
          invite_code: string;
          created_by: string;
          id?: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          currency?: string;
        };
        Relationships: [];
      };
      trip_members: {
        Row: TripMember;
        Insert: {
          trip_id: string;
          user_id: string;
          role?: 'owner' | 'member';
          joined_at?: string;
        };
        Update: {
          role?: 'owner' | 'member';
        };
        Relationships: [];
      };
      expenses: {
        Row: Expense;
        Insert: {
          trip_id: string;
          paid_by: string;
          amount: number;
          currency?: string;
          description?: string;
          receipt_path?: string | null;
          id?: string;
          created_at?: string;
        };
        Update: {
          description?: string;
          amount?: number;
          paid_by?: string;
          currency?: string;
          receipt_path?: string | null;
        };
        Relationships: [];
      };
      expense_splits: {
        Row: ExpenseSplit;
        Insert: {
          expense_id: string;
          user_id: string;
          share_amount: number;
          id?: string;
        };
        Update: {
          share_amount?: number;
        };
        Relationships: [];
      };
      payments: {
        Row: Payment;
        Insert: {
          trip_id: string;
          from_user_id: string;
          to_user_id: string;
          amount: number;
          currency?: string;
          note?: string;
          created_by: string;
          id?: string;
          created_at?: string;
        };
        Update: {
          note?: string;
          currency?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      join_trip_by_code: {
        Args: { p_code: string };
        Returns: string;
      };
      delete_expense: {
        Args: { p_expense_id: string };
        Returns: undefined;
      };
      is_trip_member: {
        Args: { p_trip_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
