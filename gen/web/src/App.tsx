// The Node/React analogue of Blazor's App.razor.cshtml: top-level router.
// Blazor discovers pages by scanning the compiled assembly for @page
// directives at runtime; React Router has no equivalent discovery
// mechanism, so this model-type template (it runs once with the full
// MetaModel, same as MainLayout/NavMenu) loops over every domain object
// and wires up its generated list/edit pages' imports + <Route>s explicitly.
import { Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./auth/ProtectedRoute";
import AuthCallback from "./auth/AuthCallback";
import Home from "./pages/Home";
// Custom list page for the "workflow" core table -- linked from the nav
// menu via its own MetaObject.Uri ("core/workflow") instead of the default
// "/{domainVar}" every other object gets (see
// src/pages/ListWorkflowCore.tsx.cshtml). Registered as a static route
// below rather than through the per-object loop, since it isn't one.
import ListWorkflowCore from "./pages/ListWorkflowCore";
import ListTeam from "./pages/ListTeam";
import EditTeam from "./pages/EditTeam";
import ListRole from "./pages/ListRole";
import EditRole from "./pages/EditRole";
import ListProjectStatus from "./pages/ListProjectStatus";
import EditProjectStatus from "./pages/EditProjectStatus";
import ListEpicStatus from "./pages/ListEpicStatus";
import EditEpicStatus from "./pages/EditEpicStatus";
import ListSprintStatus from "./pages/ListSprintStatus";
import EditSprintStatus from "./pages/EditSprintStatus";
import ListBoardType from "./pages/ListBoardType";
import EditBoardType from "./pages/EditBoardType";
import ListTaskStatus from "./pages/ListTaskStatus";
import EditTaskStatus from "./pages/EditTaskStatus";
import ListPriority from "./pages/ListPriority";
import EditPriority from "./pages/EditPriority";
import ListLabel from "./pages/ListLabel";
import EditLabel from "./pages/EditLabel";
import ListLinkType from "./pages/ListLinkType";
import EditLinkType from "./pages/EditLinkType";
import ListOrg from "./pages/ListOrg";
import EditOrg from "./pages/EditOrg";
import ListOperation from "./pages/ListOperation";
import EditOperation from "./pages/EditOperation";
import ListOpRole from "./pages/ListOpRole";
import EditOpRole from "./pages/EditOpRole";
import ListCronEvery from "./pages/ListCronEvery";
import EditCronEvery from "./pages/EditCronEvery";
import ListCronMinute from "./pages/ListCronMinute";
import EditCronMinute from "./pages/EditCronMinute";
import ListCronHour from "./pages/ListCronHour";
import EditCronHour from "./pages/EditCronHour";
import ListCronDom from "./pages/ListCronDom";
import EditCronDom from "./pages/EditCronDom";
import ListCronMonth from "./pages/ListCronMonth";
import EditCronMonth from "./pages/EditCronMonth";
import ListCronDow from "./pages/ListCronDow";
import EditCronDow from "./pages/EditCronDow";
import ListNavMenu from "./pages/ListNavMenu";
import EditNavMenu from "./pages/EditNavMenu";
import ListDataSource from "./pages/ListDataSource";
import EditDataSource from "./pages/EditDataSource";
import ListAgentStatus from "./pages/ListAgentStatus";
import EditAgentStatus from "./pages/EditAgentStatus";
import ListOnFailure from "./pages/ListOnFailure";
import EditOnFailure from "./pages/EditOnFailure";
import ListExecStatus from "./pages/ListExecStatus";
import EditExecStatus from "./pages/EditExecStatus";
import ListServerNodeStatus from "./pages/ListServerNodeStatus";
import EditServerNodeStatus from "./pages/EditServerNodeStatus";
import ListScriptType from "./pages/ListScriptType";
import EditScriptType from "./pages/EditScriptType";
import ListServerNodeType from "./pages/ListServerNodeType";
import EditServerNodeType from "./pages/EditServerNodeType";
import ListWorkflowType from "./pages/ListWorkflowType";
import EditWorkflowType from "./pages/EditWorkflowType";
import ListPrincipalStatus from "./pages/ListPrincipalStatus";
import EditPrincipalStatus from "./pages/EditPrincipalStatus";
import ListMember from "./pages/ListMember";
import EditMember from "./pages/EditMember";
import ListProject from "./pages/ListProject";
import EditProject from "./pages/EditProject";
import ListOpRoleMap from "./pages/ListOpRoleMap";
import EditOpRoleMap from "./pages/EditOpRoleMap";
import ListSchedule from "./pages/ListSchedule";
import EditSchedule from "./pages/EditSchedule";
import ListSql from "./pages/ListSql";
import EditSql from "./pages/EditSql";
import ListScript from "./pages/ListScript";
import EditScript from "./pages/EditScript";
import ListServerNode from "./pages/ListServerNode";
import EditServerNode from "./pages/EditServerNode";
import ListPrincipal from "./pages/ListPrincipal";
import EditPrincipal from "./pages/EditPrincipal";
import ListComponent from "./pages/ListComponent";
import EditComponent from "./pages/EditComponent";
import ListVersion from "./pages/ListVersion";
import EditVersion from "./pages/EditVersion";
import ListEpic from "./pages/ListEpic";
import EditEpic from "./pages/EditEpic";
import ListSprint from "./pages/ListSprint";
import EditSprint from "./pages/EditSprint";
import ListBoard from "./pages/ListBoard";
import EditBoard from "./pages/EditBoard";
import ListEventService from "./pages/ListEventService";
import EditEventService from "./pages/EditEventService";
import ListProcess from "./pages/ListProcess";
import EditProcess from "./pages/EditProcess";
import ListPrincipalOrg from "./pages/ListPrincipalOrg";
import EditPrincipalOrg from "./pages/EditPrincipalOrg";
import ListOpRoleMember from "./pages/ListOpRoleMember";
import EditOpRoleMember from "./pages/EditOpRoleMember";
import ListTask from "./pages/ListTask";
import EditTask from "./pages/EditTask";
import ListWorkflow from "./pages/ListWorkflow";
import EditWorkflow from "./pages/EditWorkflow";
import ListTaskLabel from "./pages/ListTaskLabel";
import EditTaskLabel from "./pages/EditTaskLabel";
import ListTaskLink from "./pages/ListTaskLink";
import EditTaskLink from "./pages/EditTaskLink";
import ListTaskWatcher from "./pages/ListTaskWatcher";
import EditTaskWatcher from "./pages/EditTaskWatcher";
import ListComment from "./pages/ListComment";
import EditComment from "./pages/EditComment";
import ListAttachment from "./pages/ListAttachment";
import EditAttachment from "./pages/EditAttachment";
import ListWorklog from "./pages/ListWorklog";
import EditWorklog from "./pages/EditWorklog";
import ListExecLog from "./pages/ListExecLog";
import EditExecLog from "./pages/EditExecLog";

export default function App() {
  return (
    <Routes>
      <Route path="/authentication/callback" element={<AuthCallback />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/core/workflow" element={<ListWorkflowCore />} />
          
                <Route path="/team" element={<ListTeam />} />
                <Route path="/edit-team" element={<EditTeam />} />
                <Route path="/edit-team/:id" element={<EditTeam />} />
          
                <Route path="/role" element={<ListRole />} />
                <Route path="/edit-role" element={<EditRole />} />
                <Route path="/edit-role/:id" element={<EditRole />} />
          
                <Route path="/projectstatus" element={<ListProjectStatus />} />
                <Route path="/edit-projectstatus" element={<EditProjectStatus />} />
                <Route path="/edit-projectstatus/:id" element={<EditProjectStatus />} />
          
                <Route path="/epicstatus" element={<ListEpicStatus />} />
                <Route path="/edit-epicstatus" element={<EditEpicStatus />} />
                <Route path="/edit-epicstatus/:id" element={<EditEpicStatus />} />
          
                <Route path="/sprintstatus" element={<ListSprintStatus />} />
                <Route path="/edit-sprintstatus" element={<EditSprintStatus />} />
                <Route path="/edit-sprintstatus/:id" element={<EditSprintStatus />} />
          
                <Route path="/boardtype" element={<ListBoardType />} />
                <Route path="/edit-boardtype" element={<EditBoardType />} />
                <Route path="/edit-boardtype/:id" element={<EditBoardType />} />
          
                <Route path="/taskstatus" element={<ListTaskStatus />} />
                <Route path="/edit-taskstatus" element={<EditTaskStatus />} />
                <Route path="/edit-taskstatus/:id" element={<EditTaskStatus />} />
          
                <Route path="/priority" element={<ListPriority />} />
                <Route path="/edit-priority" element={<EditPriority />} />
                <Route path="/edit-priority/:id" element={<EditPriority />} />
          
                <Route path="/label" element={<ListLabel />} />
                <Route path="/edit-label" element={<EditLabel />} />
                <Route path="/edit-label/:id" element={<EditLabel />} />
          
                <Route path="/linktype" element={<ListLinkType />} />
                <Route path="/edit-linktype" element={<EditLinkType />} />
                <Route path="/edit-linktype/:id" element={<EditLinkType />} />
          
                <Route path="/org" element={<ListOrg />} />
                <Route path="/edit-org" element={<EditOrg />} />
                <Route path="/edit-org/:id" element={<EditOrg />} />
          
                <Route path="/operation" element={<ListOperation />} />
                <Route path="/edit-operation" element={<EditOperation />} />
                <Route path="/edit-operation/:id" element={<EditOperation />} />
          
                <Route path="/oprole" element={<ListOpRole />} />
                <Route path="/edit-oprole" element={<EditOpRole />} />
                <Route path="/edit-oprole/:id" element={<EditOpRole />} />
          
                <Route path="/cronevery" element={<ListCronEvery />} />
                <Route path="/edit-cronevery" element={<EditCronEvery />} />
                <Route path="/edit-cronevery/:id" element={<EditCronEvery />} />
          
                <Route path="/cronminute" element={<ListCronMinute />} />
                <Route path="/edit-cronminute" element={<EditCronMinute />} />
                <Route path="/edit-cronminute/:id" element={<EditCronMinute />} />
          
                <Route path="/cronhour" element={<ListCronHour />} />
                <Route path="/edit-cronhour" element={<EditCronHour />} />
                <Route path="/edit-cronhour/:id" element={<EditCronHour />} />
          
                <Route path="/crondom" element={<ListCronDom />} />
                <Route path="/edit-crondom" element={<EditCronDom />} />
                <Route path="/edit-crondom/:id" element={<EditCronDom />} />
          
                <Route path="/cronmonth" element={<ListCronMonth />} />
                <Route path="/edit-cronmonth" element={<EditCronMonth />} />
                <Route path="/edit-cronmonth/:id" element={<EditCronMonth />} />
          
                <Route path="/crondow" element={<ListCronDow />} />
                <Route path="/edit-crondow" element={<EditCronDow />} />
                <Route path="/edit-crondow/:id" element={<EditCronDow />} />
          
                <Route path="/navmenu" element={<ListNavMenu />} />
                <Route path="/edit-navmenu" element={<EditNavMenu />} />
                <Route path="/edit-navmenu/:id" element={<EditNavMenu />} />
          
                <Route path="/datasource" element={<ListDataSource />} />
                <Route path="/edit-datasource" element={<EditDataSource />} />
                <Route path="/edit-datasource/:id" element={<EditDataSource />} />
          
                <Route path="/agentstatus" element={<ListAgentStatus />} />
                <Route path="/edit-agentstatus" element={<EditAgentStatus />} />
                <Route path="/edit-agentstatus/:id" element={<EditAgentStatus />} />
          
                <Route path="/onfailure" element={<ListOnFailure />} />
                <Route path="/edit-onfailure" element={<EditOnFailure />} />
                <Route path="/edit-onfailure/:id" element={<EditOnFailure />} />
          
                <Route path="/execstatus" element={<ListExecStatus />} />
                <Route path="/edit-execstatus" element={<EditExecStatus />} />
                <Route path="/edit-execstatus/:id" element={<EditExecStatus />} />
          
                <Route path="/servernodestatus" element={<ListServerNodeStatus />} />
                <Route path="/edit-servernodestatus" element={<EditServerNodeStatus />} />
                <Route path="/edit-servernodestatus/:id" element={<EditServerNodeStatus />} />
          
                <Route path="/scripttype" element={<ListScriptType />} />
                <Route path="/edit-scripttype" element={<EditScriptType />} />
                <Route path="/edit-scripttype/:id" element={<EditScriptType />} />
          
                <Route path="/servernodetype" element={<ListServerNodeType />} />
                <Route path="/edit-servernodetype" element={<EditServerNodeType />} />
                <Route path="/edit-servernodetype/:id" element={<EditServerNodeType />} />
          
                <Route path="/workflowtype" element={<ListWorkflowType />} />
                <Route path="/edit-workflowtype" element={<EditWorkflowType />} />
                <Route path="/edit-workflowtype/:id" element={<EditWorkflowType />} />
          
                <Route path="/principalstatus" element={<ListPrincipalStatus />} />
                <Route path="/edit-principalstatus" element={<EditPrincipalStatus />} />
                <Route path="/edit-principalstatus/:id" element={<EditPrincipalStatus />} />
          
                <Route path="/member" element={<ListMember />} />
                <Route path="/edit-member" element={<EditMember />} />
                <Route path="/edit-member/:id" element={<EditMember />} />
          
                <Route path="/project" element={<ListProject />} />
                <Route path="/edit-project" element={<EditProject />} />
                <Route path="/edit-project/:id" element={<EditProject />} />
          
                <Route path="/oprolemap" element={<ListOpRoleMap />} />
                <Route path="/edit-oprolemap" element={<EditOpRoleMap />} />
                <Route path="/edit-oprolemap/:id" element={<EditOpRoleMap />} />
          
                <Route path="/schedule" element={<ListSchedule />} />
                <Route path="/edit-schedule" element={<EditSchedule />} />
                <Route path="/edit-schedule/:id" element={<EditSchedule />} />
          
                <Route path="/sql" element={<ListSql />} />
                <Route path="/edit-sql" element={<EditSql />} />
                <Route path="/edit-sql/:id" element={<EditSql />} />
          
                <Route path="/script" element={<ListScript />} />
                <Route path="/edit-script" element={<EditScript />} />
                <Route path="/edit-script/:id" element={<EditScript />} />
          
                <Route path="/servernode" element={<ListServerNode />} />
                <Route path="/edit-servernode" element={<EditServerNode />} />
                <Route path="/edit-servernode/:id" element={<EditServerNode />} />
          
                <Route path="/principal" element={<ListPrincipal />} />
                <Route path="/edit-principal" element={<EditPrincipal />} />
                <Route path="/edit-principal/:id" element={<EditPrincipal />} />
          
                <Route path="/component" element={<ListComponent />} />
                <Route path="/edit-component" element={<EditComponent />} />
                <Route path="/edit-component/:id" element={<EditComponent />} />
          
                <Route path="/version" element={<ListVersion />} />
                <Route path="/edit-version" element={<EditVersion />} />
                <Route path="/edit-version/:id" element={<EditVersion />} />
          
                <Route path="/epic" element={<ListEpic />} />
                <Route path="/edit-epic" element={<EditEpic />} />
                <Route path="/edit-epic/:id" element={<EditEpic />} />
          
                <Route path="/sprint" element={<ListSprint />} />
                <Route path="/edit-sprint" element={<EditSprint />} />
                <Route path="/edit-sprint/:id" element={<EditSprint />} />
          
                <Route path="/board" element={<ListBoard />} />
                <Route path="/edit-board" element={<EditBoard />} />
                <Route path="/edit-board/:id" element={<EditBoard />} />
          
                <Route path="/eventservice" element={<ListEventService />} />
                <Route path="/edit-eventservice" element={<EditEventService />} />
                <Route path="/edit-eventservice/:id" element={<EditEventService />} />
          
                <Route path="/process" element={<ListProcess />} />
                <Route path="/edit-process" element={<EditProcess />} />
                <Route path="/edit-process/:id" element={<EditProcess />} />
          
                <Route path="/principalorg" element={<ListPrincipalOrg />} />
                <Route path="/edit-principalorg" element={<EditPrincipalOrg />} />
                <Route path="/edit-principalorg/:id" element={<EditPrincipalOrg />} />
          
                <Route path="/oprolemember" element={<ListOpRoleMember />} />
                <Route path="/edit-oprolemember" element={<EditOpRoleMember />} />
                <Route path="/edit-oprolemember/:id" element={<EditOpRoleMember />} />
          
                <Route path="/task" element={<ListTask />} />
                <Route path="/edit-task" element={<EditTask />} />
                <Route path="/edit-task/:id" element={<EditTask />} />
          
                <Route path="/workflow" element={<ListWorkflow />} />
                <Route path="/edit-workflow" element={<EditWorkflow />} />
                <Route path="/edit-workflow/:id" element={<EditWorkflow />} />
          
                <Route path="/tasklabel" element={<ListTaskLabel />} />
                <Route path="/edit-tasklabel" element={<EditTaskLabel />} />
                <Route path="/edit-tasklabel/:id" element={<EditTaskLabel />} />
          
                <Route path="/tasklink" element={<ListTaskLink />} />
                <Route path="/edit-tasklink" element={<EditTaskLink />} />
                <Route path="/edit-tasklink/:id" element={<EditTaskLink />} />
          
                <Route path="/taskwatcher" element={<ListTaskWatcher />} />
                <Route path="/edit-taskwatcher" element={<EditTaskWatcher />} />
                <Route path="/edit-taskwatcher/:id" element={<EditTaskWatcher />} />
          
                <Route path="/comment" element={<ListComment />} />
                <Route path="/edit-comment" element={<EditComment />} />
                <Route path="/edit-comment/:id" element={<EditComment />} />
          
                <Route path="/attachment" element={<ListAttachment />} />
                <Route path="/edit-attachment" element={<EditAttachment />} />
                <Route path="/edit-attachment/:id" element={<EditAttachment />} />
          
                <Route path="/worklog" element={<ListWorklog />} />
                <Route path="/edit-worklog" element={<EditWorklog />} />
                <Route path="/edit-worklog/:id" element={<EditWorklog />} />
          
                <Route path="/execlog" element={<ListExecLog />} />
                <Route path="/edit-execlog" element={<EditExecLog />} />
                <Route path="/edit-execlog/:id" element={<EditExecLog />} />
                <Route path="*" element={<p role="alert">Sorry, there's nothing at this address.</p>} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
