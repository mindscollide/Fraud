import React, { useState, useEffect } from "react";
import { Header, Sidebar, Main } from "../../Components/Layout";
import { Notification, Message } from "../../Components/Elements";
import { Layout } from "antd";
import { UserSelection, } from "../../Routes/routingData";
import { Loader } from "../../Components/Elements";
import { useSelector ,useDispatch} from "react-redux";
import {SomeThingWentWrongRemove} from '../../store/actions/ui-actions'
import { useNavigate } from "react-router";
import Helper from "../../Common/Functions/history_logout";
import { preloadLookups } from "../../store/actions/lookup-actions";
import { showNotification } from "../../Components/Elements/Notifications";
import { NOT_FOUND_MESSAGE } from "../../Common/Functions/messages";
const Dashboard = () => {
  const navigate = useNavigate();
  Helper.navigate = navigate;
  const reports = useSelector((state) => state.reports);
  const auth = useSelector((state) => state.auth);
  const ui = useSelector((state) => state.ui);
  const dispatch = useDispatch();
  const { Content } = Layout;
  const [load, setLoad] = useState(false);
  const [open, setOpen] = useState({
    open:false,
    message:''
  });
 
  // code to set loader on api calls, just add the chunk of state in "if" and "else" block and also as dependency:
  useEffect(() => {
    if (reports.isLoading) {
      setLoad(true);
    }

    if (!reports.isLoading) {
      setLoad(false);
    }
  }, [reports.isLoading]);
  // a search the user ran found nothing (store/not-found-middleware.js)
  useEffect(() => {
    if (ui.NotFoundCount > 0) {
      showNotification(NOT_FOUND_MESSAGE);
    }
  }, [ui.NotFoundCount]);
  useEffect(() => {
    if (ui.SomeThingWentWrong===true) {
      setOpen({
        ...open,
        open:true,
        message:"Unable  to connect to server please check your connection or contact support"
      });
      dispatch(SomeThingWentWrongRemove())
    }
  }, [ui.SomeThingWentWrong]);
  // useEffect(() => {
  //   if (writeOffCases.Loading) {
  //     setLoad(true);
  //   }

  //   if (!writeOffCases.Loading) {
  //     setLoad(false);
  //   }
  // }, [writeOffCases.Loading]);
  // useEffect(() => {
  //   if (wofApprovals.Loading) {
  //     setLoad(true);
  //   }
  //   if (!wofApprovals.Loading) {
  //     setLoad(false);
  //   }
  // }, [wofApprovals.Loading]);
  useEffect(() => {
    if (auth.isLoggedIn===true) {
      setOpen({
        ...open,
        open:true,
        message:"Login Successfully"
      });
    }
  }, [auth.isLoggedIn]);
  // Find customer account from misys loader:
  // useEffect(() => {
  //   if (findCustomerFromMisys.isLoading) {
  //     setLoad(true);
  //   }

  //   if (!findCustomerFromMisys.isLoading) {
  //     setLoad(false);
  //   }
  // }, [findCustomerFromMisys.isLoading]);
  const token = JSON.parse(localStorage.getItem("token"));
  const UserDetails = JSON.parse(localStorage.getItem("UserDetails")); 
  const role = parseInt(JSON.parse(localStorage.getItem("role")));
  const [AppContent, setAppContent] = useState(UserSelection(token, role));
  // signIn preloads the dropdown lists, but a page reload empties the store,
  // so load them again here (ensureLookup skips lists already loaded).
  useEffect(() => {
    dispatch(preloadLookups(role));
  }, []);
  return  (
    <>
        <Layout style={Style.Shell}>
          <Header
            title={AppContent.Title}
            UserDetails={UserDetails}
            Notification ={AppContent.Notification}
          />
          <Content>
            <Layout>
              <Sidebar Links={AppContent.SidebarData}  ui={ui} />
              <Main
                routingData={AppContent.MainMenu}
                role={AppContent.UserRoleId}
              />
            </Layout>
          </Content>
          <Notification setOpen={setOpen} open={open.open} message={open.message} />
        </Layout>
        {load?<Loader/>:null}
      </>
  )

};
const Style = {
  // Header/Sidebar/Main/Footer are all fixed-positioned (see their own
  // CSS), so none of them occupy space in normal document flow anymore —
  // this just guarantees the shell itself is pinned to exactly one
  // viewport and never grows the page/body height, so there's no
  // page-level scrollbar on any resolution. Login/SignUp/404 render
  // outside Dashboard entirely and are unaffected.
  Shell: {
    height: "100vh",
    overflow: "hidden",
  },
};
export default Dashboard;
