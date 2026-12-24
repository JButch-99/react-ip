import { useState, type SubmitEvent } from "react"
import { auth } from "./firebase"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth"

function SignIn() {
  const [signUpSuccess, doSignUpSuccess] = useState<string | null>(null);
  const [signInSuccess, doSignInSuccess] = useState<string | null>(null); 
  const [signOutSuccess, doSignOutSuccess] = useState<string | null>(null);

  function doSignUp(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    createUserWithEmailAndPassword(auth, email, password).then((userCredential) => {
      doSignUpSuccess(`You have successfully signed up! Welcome to the family, ${userCredential.user.email}`)
    }).catch((error) => {
      doSignUpSuccess(`There was an error! ${error.message}`)
    });
  }

  function doSignIn(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    signInWithEmailAndPassword(auth, email, password).then((userCredentials) => {
      doSignInSuccess(`You've successfully logged in! Welcome, ${userCredentials.user.email}`)
    }).catch((error) => {
      doSignInSuccess(`We had an error signing in! ${error.message}`)
    })
  }

  function doSignOut() {
    signOut(auth).then(() => {doSignOutSuccess("You've successfully signed out!")}).catch((error) => {doSignOutSuccess(`There was an error! ${error.message}`)})
  }

  return (
    <div className="auth_frame">
    <div className="toggleUser">
      <h1 className="sign">Sign Up!</h1>
      {signUpSuccess}
      <form onSubmit={doSignUp}>
        <input type="text" name="email" placeholder="Email" />
        <input type="password" name="password" placeholder="Password"/>
        <button type="submit">Sign Up!</button>
      </form>
    </div>

    <div className="toggleUser">
      <h1 className="sign">Sign In</h1>
      {signInSuccess}
        <form onSubmit={doSignIn}>
        <input type="text" name="email" placeholder="Email" />
        <input type="password" name="password" placeholder="Password" />
        <button type="submit">Sign IN </button>
      </form>
    </div>

    <div className="toggleUser">
      <h1 className="sign">Sign Out</h1>
        {signOutSuccess}
          <button onClick={doSignOut}>Sign Out!</button>
      </div>
    </div>
  )
}

export default SignIn;