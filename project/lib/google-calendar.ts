import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

export class GoogleCalendarService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.NEXTAUTH_URL
    );
  }

  setCredentials(tokens: { access_token?: string; refresh_token?: string }) {
    this.oauth2Client.setCredentials(tokens);
  }

  async getCalendar() {
    return google.calendar({ version: 'v3', auth: this.oauth2Client });
  }

  async getFreeBusyInfo(calendarId: string, timeMin: string, timeMax: string) {
    try {
      const calendar = await this.getCalendar();
      const response = await calendar.freebusy.query({
        requestBody: {
          timeMin,
          timeMax,
          items: [{ id: calendarId }],
        },
      });
      
      return response.data.calendars?.[calendarId]?.busy || [];
    } catch (error) {
      console.error('Error getting free/busy info:', error);
      throw error;
    }
  }

  async createEvent(calendarId: string, event: any) {
    try {
      const calendar = await this.getCalendar();
      const response = await calendar.events.insert({
        calendarId,
        requestBody: event,
        conferenceDataVersion: 1,
      });
      
      return response.data;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  }

  async getEvents(calendarId: string, timeMin: string, timeMax: string) {
    try {
      const calendar = await this.getCalendar();
      const response = await calendar.events.list({
        calendarId,
        timeMin,
        timeMax,
        singleEvents: true,
        orderBy: 'startTime',
      });
      
      return response.data.items || [];
    } catch (error) {
      console.error('Error getting events:', error);
      throw error;
    }
  }

  async updateEvent(calendarId: string, eventId: string, event: any) {
    try {
      const calendar = await this.getCalendar();
      const response = await calendar.events.update({
        calendarId,
        eventId,
        requestBody: event,
      });
      
      return response.data;
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  }

  async deleteEvent(calendarId: string, eventId: string) {
    try {
      const calendar = await this.getCalendar();
      await calendar.events.delete({
        calendarId,
        eventId,
      });
      
      return true;
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  }
}