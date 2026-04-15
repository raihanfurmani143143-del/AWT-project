import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}! 👋`);
      navigate(u.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-logo">📚 BookShelf</div>
          <h2>Welcome back,<br /><em>dear reader</em></h2>
          <p>Your next great book is waiting.</p>
          <div className="auth-books">
            {['📖','📗','📕','📘','📙'].map((e,i) => (
              <span key={i} style={{ fontSize: 40, animationDelay: `${i*0.3}s` }} className="float-book">{e}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-box animate-up">
          <div className="auth-form-header">
            <h1>Sign In</h1>
            <p>No account? <Link to="/register">Create one free</Link></p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm(p => ({...p, email: e.target.value}))} required autoFocus />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="input-with-toggle">
                <input type={showPass ? 'text' : 'password'} placeholder="Your password"
                  value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} required />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width:'100%', justifyContent:'center' }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <div className="divider-text"><span>quick demo</span></div>
          <div className="auth-demo">
            <button className="demo-btn user-demo" onClick={() => setForm({ email:'user@demo.com', password:'demo123' })}>
              <span className="demo-icon">👤</span>
              <div><div className="demo-label">User Demo</div><div className="demo-cred">user@demo.com / demo123</div></div>
            </button>
            <button className="demo-btn admin-demo" onClick={() => setForm({ email:'admin@demo.com', password:'admin123' })}>
              <span className="demo-icon">⚙️</span>
              <div><div className="demo-label">Admin Demo</div><div className="demo-cred">admin@demo.com / admin123</div></div>
            </button>
          </div>
          <p className="auth-hint">
            ⚙️ Admin → <strong>Admin Dashboard</strong> &nbsp;|&nbsp; 👤 User → <strong>Bookstore</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Validation patterns
  const patterns = {
    name: /^[a-zA-Z\s]{2,50}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[0-9\+\-\s\(\)]{10,15}$/,
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  };

  const validateField = (field, value) => {
    const newErrors = { ...errors };

    switch(field) {
      case 'name':
        if (!value.trim()) newErrors.name = 'Name is required';
        else if (value.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';
        else if (!patterns.name.test(value)) newErrors.name = 'Only letters and spaces allowed (2-50 characters)';
        else delete newErrors.name;
        break;

      case 'email':
        if (!value.trim()) newErrors.email = 'Email is required';
        else if (!patterns.email.test(value)) newErrors.email = 'Please enter a valid email (example@domain.com)';
        else delete newErrors.email;
        break;

      case 'phone':
        if (value && !patterns.phone.test(value)) newErrors.phone = 'Invalid phone number format (10-15 digits)';
        else delete newErrors.phone;
        break;

      case 'password':
        if (!value) newErrors.password = 'Password is required';
        else if (value.length < 8) newErrors.password = 'Password must be at least 8 characters';
        else if (!patterns.password.test(value)) 
          newErrors.password = 'Password must contain uppercase, lowercase, number, and special character';
        else delete newErrors.password;
        break;

      case 'confirm':
        if (!value) newErrors.confirm = 'Confirm password is required';
        else if (value !== form.password) newErrors.confirm = 'Passwords do not match';
        else delete newErrors.confirm;
        break;

      default: break;
    }

    setErrors(newErrors);
    return !newErrors[field];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({...p, [name]: value}));
    if (touched[name]) validateField(name, value);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(p => ({...p, [name]: true}));
    validateField(name, value);
  };

  const getPasswordStrength = () => {
    const pass = form.password;
    if (!pass) return { level: 0, text: '', color: '#ccc' };
    
    let strength = 0;
    if (pass.length >= 8) strength++;
    if (pass.length >= 12) strength++;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) strength++;
    if (/\d/.test(pass)) strength++;
    if (/@$!%*?&/.test(pass)) strength++;

    const levels = [
      { text: 'Weak', color: '#ef4444' },
      { text: 'Fair', color: '#f97316' },
      { text: 'Good', color: '#eab308' },
      { text: 'Strong', color: '#84cc16' },
      { text: 'Very Strong', color: '#22c55e' }
    ];

    return { level: Math.min(strength, 4), text: levels[Math.min(strength, 4)].text, color: levels[Math.min(strength, 4)].color };
  };

  const isFormValid = () => {
    return form.name && form.email && form.password && form.confirm && 
           !errors.name && !errors.email && !errors.password && !errors.confirm &&
           (!form.phone || !errors.phone);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    Object.keys(form).forEach(field => {
      if (field !== 'phone' || form.phone) validateField(field, form[field]);
    });

    if (!isFormValid()) return toast.error('Please fix all errors before submitting');

    setLoading(true);
    try {
      const u = await register(form.name, form.email, form.password);
      toast.success(`Welcome to BookShelf, ${u.name.split(' ')[0]}! 🎉`);
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-logo">📚 BookShelf</div>
          <h2>Join thousands<br />of <em>book lovers</em></h2>
          <p>Discover, collect, and share your reading journey.</p>
          <div className="auth-books">
            {['📚','📖','📗','📕','📘'].map((e,i) => (
              <span key={i} style={{ fontSize:40, animationDelay:`${i*0.3}s` }} className="float-book">{e}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-box animate-up">
          <div className="auth-form-header">
            <h1>Create Account</h1>
            <p>Already a member? <Link to="/login">Sign in</Link></p>
          </div>
          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="form-group">
              <label>Full Name <span style={{color:'#ef4444'}}>*</span></label>
              <input name="name" placeholder="Your full name" value={form.name}
                onChange={handleChange} onBlur={handleBlur} autoFocus
                style={{ borderColor: touched.name ? (errors.name ? '#ef4444' : '#22c55e') : '#ddd' }} />
              {touched.name && (
                <>
                  {errors.name ? (
                    <span style={{color:'#ef4444', fontSize:'12px', marginTop:'4px'}}>{errors.name}</span>
                  ) : (
                    <span style={{color:'#22c55e', fontSize:'12px', marginTop:'4px'}}>✓ Valid name</span>
                  )}
                </>
              )}
              {!touched.name && <span style={{color:'#888', fontSize:'11px', marginTop:'4px'}}>Letters and spaces only</span>}
            </div>

            {/* Email Address */}
            <div className="form-group">
              <label>Email Address <span style={{color:'#ef4444'}}>*</span></label>
              <input name="email" type="email" placeholder="you@example.com" value={form.email}
                onChange={handleChange} onBlur={handleBlur}
                style={{ borderColor: touched.email ? (errors.email ? '#ef4444' : '#22c55e') : '#ddd' }} />
              {touched.email && (
                <>
                  {errors.email ? (
                    <span style={{color:'#ef4444', fontSize:'12px', marginTop:'4px'}}>{errors.email}</span>
                  ) : (
                    <span style={{color:'#22c55e', fontSize:'12px', marginTop:'4px'}}>✓ Valid email</span>
                  )}
                </>
              )}
              {!touched.email && <span style={{color:'#888', fontSize:'11px', marginTop:'4px'}}>Must be a valid email address</span>}
            </div>

            {/* Phone Number */}
            <div className="form-group">
              <label>Phone Number <span style={{color:'#888', fontSize:'12px'}}>(optional)</span></label>
              <input name="phone" placeholder="+1 (123) 456-7890" value={form.phone}
                onChange={handleChange} onBlur={handleBlur}
                style={{ borderColor: touched.phone && form.phone ? (errors.phone ? '#ef4444' : '#22c55e') : '#ddd' }} />
              {touched.phone && form.phone && (
                <>
                  {errors.phone ? (
                    <span style={{color:'#ef4444', fontSize:'12px', marginTop:'4px'}}>{errors.phone}</span>
                  ) : (
                    <span style={{color:'#22c55e', fontSize:'12px', marginTop:'4px'}}>✓ Valid phone</span>
                  )}
                </>
              )}
              {!touched.phone && <span style={{color:'#888', fontSize:'11px', marginTop:'4px'}}>10-15 digits with optional formatting</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label>Password <span style={{color:'#ef4444'}}>*</span></label>
              <input name="password" type="password" placeholder="Create a strong password" value={form.password}
                onChange={handleChange} onBlur={handleBlur}
                style={{ borderColor: touched.password ? (errors.password ? '#ef4444' : '#22c55e') : '#ddd' }} />
              
              {/* Password Strength Indicator */}
              {form.password && (
                <div style={{marginTop:'8px'}}>
                  <div style={{display:'flex', gap:'4px', marginBottom:'4px'}}>
                    {[...Array(5)].map((_, i) => (
                      <div key={i} style={{
                        flex: 1, height:'4px', borderRadius:'2px',
                        backgroundColor: i <= getPasswordStrength().level ? getPasswordStrength().color : '#e5e7eb'
                      }} />
                    ))}
                  </div>
                  <span style={{fontSize:'12px', color: getPasswordStrength().color}}>
                    Strength: {getPasswordStrength().text}
                  </span>
                </div>
              )}

              {touched.password && (
                <>
                  {errors.password ? (
                    <span style={{color:'#ef4444', fontSize:'12px', marginTop:'4px', display:'block'}}>{errors.password}</span>
                  ) : (
                    <span style={{color:'#22c55e', fontSize:'12px', marginTop:'4px', display:'block'}}>✓ Strong password</span>
                  )}
                </>
              )}
              {!touched.password && (
                <ul style={{fontSize:'11px', color:'#888', margin:'4px 0 0 0', paddingLeft:'18px'}}>
                  <li>At least 8 characters</li>
                  <li>1 uppercase letter (A-Z)</li>
                  <li>1 lowercase letter (a-z)</li>
                  <li>1 number (0-9)</li>
                  <li>1 special character (@$!%*?&)</li>
                </ul>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label>Confirm Password <span style={{color:'#ef4444'}}>*</span></label>
              <input name="confirm" type="password" placeholder="Repeat your password" value={form.confirm}
                onChange={handleChange} onBlur={handleBlur}
                style={{ borderColor: touched.confirm ? (errors.confirm ? '#ef4444' : '#22c55e') : '#ddd' }} />
              {touched.confirm && (
                <>
                  {errors.confirm ? (
                    <span style={{color:'#ef4444', fontSize:'12px', marginTop:'4px'}}>{errors.confirm}</span>
                  ) : (
                    <span style={{color:'#22c55e', fontSize:'12px', marginTop:'4px'}}>✓ Passwords match</span>
                  )}
                </>
              )}
            </div>

            <button type="submit" className="btn btn-gold btn-lg" style={{ width:'100%', justifyContent:'center' }} disabled={loading || !isFormValid()}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
