export default function UserProfileSettingsNav(context) {
    context.getPageProxy().getClientData().SlideOutMenu = true;
    return context.executeAction('/MirataFormsDemoComponents/Actions/User/UserProfileSettings.action');
}
