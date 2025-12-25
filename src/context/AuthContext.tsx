import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { client } from '../lib/sanity';
import type { AuthUser, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple hash function for demo (in production, use bcrypt on server)
async function simpleHash(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check for existing session on mount
    useEffect(() => {
        const savedUser = localStorage.getItem('vrared_mls_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                localStorage.removeItem('vrared_mls_user');
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            setIsLoading(true);
            const normalizedEmail = email.toLowerCase().trim();

            console.log('🔐 Attempting login for:', normalizedEmail);

            // First, check if MLS credentials exist for this email
            const credentialsQuery = `*[_type == "mlsCredentials" && lower(email) == $email && isActive == true][0]{
                _id,
                email,
                passwordHash,
                member->{
                    _id,
                    name,
                    category,
                    logo,
                    email
                }
            }`;

            const credentials = await client.fetch(credentialsQuery, { email: normalizedEmail });
            console.log('📋 MLS Credentials found:', credentials ? 'Yes' : 'No');

            if (!credentials) {
                // If no MLS credentials, check if member exists with this email
                const memberQuery = `*[_type == "member" && lower(email) == $email && status == "Verified"][0]`;
                const member = await client.fetch(memberQuery, { email: normalizedEmail });

                console.log('👤 Member found:', member ? member.name : 'No');

                if (member) {
                    // Member exists but hasn't set up MLS credentials
                    // For demo purposes, allow login with password 'demo123'
                    if (password === 'demo123') {
                        console.log('✅ Demo login successful for:', member.name);
                        const authUser: AuthUser = {
                            memberId: member._id,
                            memberName: member.name,
                            memberEmail: member.email || email,
                            memberLogo: member.logo,
                            memberCategory: member.category
                        };

                        setUser(authUser);
                        localStorage.setItem('vrared_mls_user', JSON.stringify(authUser));
                        return true;
                    } else {
                        console.log('❌ Wrong password for member');
                    }
                } else {
                    console.log('❌ No verified member found with this email');
                    // Debug: List all members to see what emails exist
                    const allMembers = await client.fetch(`*[_type == "member" && status == "Verified"]{name, email}`);
                    console.log('📝 All verified members:', allMembers);
                }

                return false;
            }

            // Verify password for MLS credentials
            const hashedPassword = await simpleHash(password);
            if (hashedPassword !== credentials.passwordHash) {
                console.log('❌ Password hash mismatch');
                return false;
            }

            const authUser: AuthUser = {
                memberId: credentials.member._id,
                memberName: credentials.member.name,
                memberEmail: credentials.email,
                memberLogo: credentials.member.logo,
                memberCategory: credentials.member.category
            };

            setUser(authUser);
            localStorage.setItem('vrared_mls_user', JSON.stringify(authUser));

            return true;
        } catch (error) {
            console.error('Login error:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('vrared_mls_user');
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            login,
            logout,
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
