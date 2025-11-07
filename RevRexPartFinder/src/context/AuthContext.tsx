import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, AuthState } from '../types';
import { supabase, getProfile, getPartnerProfile, subscribeToAuthChanges } from '../services/supabase';

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, role: 'admin' | 'partner' | 'customer') => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null,
  });

  const refreshProfile = async () => {
    if (!state.session?.user?.id) return;

    try {
      const { data: profile, error } = await getProfile(state.session.user.id);
      
      if (error) {
        setState(prev => ({ ...prev, error: error.message }));
        return;
      }

      if (profile) {
        let partnerProfile = null;
        if (profile.role === 'partner') {
          const { data: partner } = await getPartnerProfile(state.session.user.id);
          partnerProfile = partner;
        }

        const user: User = {
          id: profile.id,
          email: profile.email || state.session.user.email || '',
          name: profile.name,
          phone: profile.phone,
          avatar_url: profile.avatar_url,
          role: profile.role,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
        };

        setState(prev => ({
          ...prev,
          user,
          loading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false,
      }));
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('🔵 AuthContext.signIn() called');
    console.log('  📧 Email:', email);
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      console.log('🌐 Calling Supabase auth.signInWithPassword...');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('📥 Supabase response received');
      console.log('  ✅ Data:', data ? 'Present' : 'Null');
      console.log('  ❌ Error:', error ? error.message : 'None');

      if (error) {
        console.error('❌ LOGIN ERROR:', error);
        console.error('  Message:', error.message);
        console.error('  Status:', error.status);
        setState(prev => ({
          ...prev,
          error: error.message,
          loading: false,
        }));
        return;
      }

      if (data.session) {
        console.log('✅ Session created successfully');
        console.log('  User ID:', data.session.user.id);
        console.log('  Email:', data.session.user.email);
      }

      setState(prev => ({
        ...prev,
        session: data.session,
        loading: false,
      }));
    } catch (error) {
      console.error('💥 EXCEPTION in signIn:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false,
      }));
    }
  };

  const signUp = async (
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'partner' | 'customer'
  ) => {
    console.log('🟢 AuthContext.signUp() called');
    console.log('  📧 Email:', email);
    console.log('  👤 Name:', name);
    console.log('  🎭 Role:', role);
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      console.log('🌐 Calling Supabase auth.signUp...');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
          },
        },
      });

      console.log('📥 Supabase signup response received');
      console.log('  ✅ Data:', data ? 'Present' : 'Null');
      console.log('  ❌ Error:', error ? error.message : 'None');

      if (error) {
        console.error('❌ SIGNUP ERROR:', error);
        console.error('  Message:', error.message);
        console.error('  Status:', error.status);
        setState(prev => ({
          ...prev,
          error: error.message,
          loading: false,
        }));
        return;
      }

      if (data.user) {
        console.log('✅ User created successfully');
        console.log('  User ID:', data.user.id);
        console.log('  Email:', data.user.email);
        console.log('  Metadata:', JSON.stringify(data.user.user_metadata));
      }

      if (data.session) {
        console.log('✅ Session created (auto-login)');
      } else {
        console.log('⚠️ No session - email confirmation may be required');
      }

      setState(prev => ({
        ...prev,
        session: data.session,
        loading: false,
      }));
    } catch (error) {
      console.error('💥 EXCEPTION in signUp:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false,
      }));
    }
  };

  const signOut = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        setState(prev => ({
          ...prev,
          error: error.message,
          loading: false,
        }));
        return;
      }

      setState({
        user: null,
        session: null,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false,
      }));
    }
  };

  const resetPassword = async (email: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);

      if (error) {
        setState(prev => ({
          ...prev,
          error: error.message,
          loading: false,
        }));
        return;
      }

      setState(prev => ({
        ...prev,
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        loading: false,
      }));
    }
  };

  useEffect(() => {
    // Check initial session
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          setState(prev => ({
            ...prev,
            session,
            loading: false,
          }));
          
          if (session.user?.id) {
            const { data: profile } = await getProfile(session.user.id);
            
            if (profile) {
              const user: User = {
                id: profile.id,
                email: profile.email || session.user.email || '',
                name: profile.name,
                phone: profile.phone,
                avatar_url: profile.avatar_url,
                role: profile.role,
                created_at: profile.created_at,
                updated_at: profile.updated_at,
              };

              setState(prev => ({
                ...prev,
                user,
              }));
            }
          }
        } else {
          setState(prev => ({
            ...prev,
            loading: false,
          }));
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setState(prev => ({
          ...prev,
          loading: false,
        }));
      }
    };

    initializeAuth();

    const { data: { subscription } } = subscribeToAuthChanges(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setState(prev => ({
          ...prev,
          session,
          loading: false,
        }));
        
        if (session?.user?.id) {
          const { data: profile } = await getProfile(session.user.id);
          
          if (profile) {
            let partnerProfile = null;
            if (profile.role === 'partner') {
              const { data: partner } = await getPartnerProfile(session.user.id);
              partnerProfile = partner;
            }

            const user: User = {
              id: profile.id,
              email: profile.email || session.user.email || '',
              name: profile.name,
              phone: profile.phone,
              avatar_url: profile.avatar_url,
              role: profile.role,
              created_at: profile.created_at,
              updated_at: profile.updated_at,
            };

            setState(prev => ({
              ...prev,
              user,
            }));
          }
        }
      } else if (event === 'SIGNED_OUT') {
        setState({
          user: null,
          session: null,
          loading: false,
          error: null,
        });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        signIn,
        signUp,
        signOut,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};