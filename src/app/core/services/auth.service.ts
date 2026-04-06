// auth.service.ts — Servicio de autenticación.
//
// Este servicio es el corazón de la autenticación en la app Angular.
// Su responsabilidad: todo lo relacionado con login, logout, y estado del usuario.
//
// Usamos signal() para el estado del usuario porque Angular 17+ puede detectar
// cambios en signals automáticamente y actualizar la vista sin necesidad de
// suscribirse a un Observable ni llamar a markForCheck().
//
// Comparación:
//   Antes (RxJS): currentUser$ = new BehaviorSubject<User | null>(null)
//   Ahora (Signals): currentUser = signal<User | null>(null)
//   Ambos funcionan, pero los signals son más simples de leer y usar en templates.

import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginRequest, LoginResponse } from '../../models/user.model';

// @Injectable({ providedIn: 'root' }) hace que este servicio sea un SINGLETON.
// Singleton = existe UNA SOLA instancia en toda la aplicación.
// Esto es perfecto para guardar el estado de autenticación — si hubiera múltiples
// instancias, cada componente vería un estado diferente.
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // La URL base de la API viene del environment — así cambiamos fácilmente entre
  // desarrollo y producción sin tocar el código.
  private readonly apiUrl = environment.apiUrl;

  // KEY_TOKEN es la clave que usamos en localStorage para guardar el JWT.
  // La declaramos como constante privada para no repetir el string 'auth_token'
  // en múltiples lugares (si lo cambias, solo lo cambias aquí).
  private readonly KEY_TOKEN = 'auth_token';

  // Signal para el usuario actual. Puede ser un User o null (si no está logueado).
  // Los componentes pueden leer este signal directamente: authService.currentUser()
  // Angular actualiza la vista automáticamente cuando el signal cambia.
  currentUser = signal<User | null>(null);

  // Inyectamos HttpClient en el constructor — esto es inyección de dependencias.
  // Angular se encarga de crear la instancia de HttpClient y pasárnosla.
  // Nunca hacemos 'new HttpClient()' manualmente.
  constructor(private http: HttpClient) {
    // Al iniciar el servicio, intentamos restaurar el usuario desde localStorage.
    // Esto mantiene la sesión cuando el usuario recarga la página.
    this.restoreSession();
  }

  /**
   * login — Envía credenciales al backend y guarda el token si son correctas.
   *
   * Devuelve un Observable porque HttpClient es asíncrono.
   * El componente se suscribe para saber cuándo termina y qué pasó.
   *
   * tap() ejecuta efectos secundarios (guardar en localStorage) sin modificar
   * los datos que fluyen por el Observable.
   */
  login(email: string, password: string): Observable<LoginResponse> {
    const body: LoginRequest = { email, password };

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, body)
      .pipe(
        // tap() se ejecuta cuando la respuesta llega exitosamente.
        // Guardamos el token y actualizamos el signal del usuario.
        tap((response) => {
          localStorage.setItem(this.KEY_TOKEN, response.token);
          this.currentUser.set(response.user);
        })
      );
  }

  /**
   * me — Consulta el backend para obtener los datos del usuario autenticado.
   * Útil para verificar que el token sigue siendo válido al recargar la app.
   */
  me(): Observable<{ success: boolean; user: User }> {
    return this.http
      .get<{ success: boolean; user: User }>(`${this.apiUrl}/auth/me`)
      .pipe(
        tap((response) => {
          // Actualizamos el signal con los datos frescos del servidor
          this.currentUser.set(response.user);
        })
      );
  }

  /**
   * logout — Limpia el estado de autenticación.
   * Elimina el token de localStorage y resetea el signal del usuario.
   */
  logout(): void {
    localStorage.removeItem(this.KEY_TOKEN);
    // null indica que no hay usuario logueado
    this.currentUser.set(null);
  }

  /**
   * isLoggedIn — Verifica si hay un token guardado.
   * Se usa en el AuthGuard para proteger rutas.
   *
   * Nota: esto solo verifica que el token EXISTE, no que sea válido.
   * Si el token expiró, la primera llamada a la API devolverá 401.
   */
  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.KEY_TOKEN);
  }

  /**
   * getToken — Devuelve el token JWT guardado o null si no hay sesión.
   * Lo usa el interceptor JWT para agregar el header Authorization a cada request.
   */
  getToken(): string | null {
    return localStorage.getItem(this.KEY_TOKEN);
  }

  /**
   * restoreSession — Intenta restaurar los datos del usuario desde localStorage.
   * Se llama automáticamente cuando el servicio se inicializa.
   *
   * Si hay un token guardado, decodificamos el payload del JWT para obtener
   * los datos básicos del usuario sin necesitar llamar a la API.
   *
   * Estructura de un JWT: header.payload.signature (separados por puntos)
   * El payload es base64 — podemos decodificarlo sin el secreto.
   */
  private restoreSession(): void {
    const token = this.getToken();
    if (!token) return;

    try {
      // El payload del JWT es la parte del medio (índice 1).
      // atob() decodifica base64. JSON.parse() convierte el string a objeto.
      // Reemplazamos '-' y '_' porque el JWT usa base64url, no base64 estándar.
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));

      // Verificar que el token no haya expirado comparando con la fecha actual.
      // payload.exp está en segundos (Unix timestamp), Date.now() en milisegundos.
      const isExpired = payload.exp * 1000 < Date.now();

      if (isExpired) {
        // Si el token expiró, limpiamos localStorage para que el guard redirija a login
        this.logout();
        return;
      }

      // Restauramos el usuario desde el payload del token
      this.currentUser.set({
        id: payload.userId,
        name: payload.name,
        email: payload.email,
      });
    } catch {
      // Si el token tiene un formato inválido, lo eliminamos
      this.logout();
    }
  }
}
