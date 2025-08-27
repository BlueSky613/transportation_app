"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '@/lib/firebase'
import { UserProfile } from '@/types'

interface AuthContextType {
  user: User | null
  userData: UserProfile | null
  loading: boolean
  signUp: (email: string, password: string, name: string, userType: UserProfile['userType'], additionalData?: any) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user)
        // Fetch user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid))
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserProfile)
        }
      } else {
        setUser(null)
        setUserData(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signUp = async (
    email: string,
    password: string,
    name: string,
    userType: UserProfile['userType'],
    additionalData?: any
  ) => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)

    // Update display name
    await updateProfile(user, { displayName: name })

    // Create user document in Firestore
    const userData: UserProfile = {
      uid: user.uid,
      email,
      name,
      userType,
      isVerified: false,
      createdAt: new Date(),
      subscriptionStatus: userType === 'passenger' ? "undefined" : 'pending',
      verificationStatus: {
        email: false,
        phone: false,
        document: false,
        face: false,
        background: false,
        professional: false,
      },
      ...additionalData
    }

    await setDoc(doc(db, 'users', user.uid), userData)
    setUserData(userData)
  }

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid))

      if (!userDoc.exists()) {
        // Create new user profile for Google sign-in (default as passenger)
        const userData: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          name: user.displayName || '',
          userType: 'passenger',
          isVerified: true, // Google users are pre-verified
          createdAt: new Date(),
          profilePhoto: user.photoURL || undefined,
          verificationStatus: {
            email: true,
            phone: false,
            document: false,
            face: false,
            background: false,
            professional: false,
          },
        }

        await setDoc(doc(db, 'users', user.uid), userData)
        setUserData(userData)
      }
    } catch (error: Error | any) {
      throw error
    }
  }

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('No user logged in')

    await setDoc(doc(db, 'users', user.uid), data, { merge: true })

    // Update local state
    setUserData(prev => prev ? { ...prev, ...data } : null)
  }

  const logout = async () => {
    await signOut(auth)
    setUser(null)
    setUserData(null)
  }

  const value = {
    user,
    userData,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    logout,
    updateUserProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
