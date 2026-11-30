/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-misused-promises */
import CommentBubble from "@/components/Comments/CommentTextArea/CommentBubble/CommentBubble";
import CommentTextArea from "@/components/Comments/CommentTextArea/CommentTextArea";
import type { CommentTextAreaValues } from "@/components/Comments/CommentTextArea/CommentTextArea";
import PillButton from "@/components/atoms/PillButton/PillButton";
import useUserSession from "@/hooks/useUserSession";
import { api } from "@/utils/api";
import { HandThumbUpIcon } from "@heroicons/react/24/outline";
import { HandThumbUpIcon as HandThumbUpIconSolid } from "@heroicons/react/24/solid";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useState } from "react";
import TechTagRow from "../../TechTagRow/TechTagRow";
import type { ProjectModel } from "../Project.model";
import MemberTagRow from "@/components/atoms/MemberTagRow/MemberTagRow";
import { EditProjectModal } from "@/components/NewProjectModal/NewProjectModal";
import { formatDateForDisplayLong } from "@/helpers/dateFormatters";

interface ProjectCardProps {
  project: ProjectModel;
  isUserAttendEvent: boolean;
}

export default function ProjectCard({
  project,
  isUserAttendEvent,
}: ProjectCardProps) {
  const utils = api.useContext();
  const user = useUserSession();
  const isUserAttendingEvent: boolean = isUserAttendEvent;
  const { handleSubmit, register, reset } = useForm();
  const { mutateAsync: createComment, isLoading } =
    api.projects.createComment.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });
  const { mutateAsync: deleteComment } = api.projects.deleteComment.useMutation(
    {
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    }
  );
  const { mutateAsync: editComment } = api.projects.updateComment.useMutation({
    onSuccess: async () => {
      await utils.events.findUnique.invalidate({
        id: project.eventId,
      });
    },
  });

  const onCommentSubmit = async (data: CommentTextAreaValues) => {
    await createComment({
      comment: data.comment,
      projectId: project.id,
    });

    reset();
  };

  const onCommentDelete = async (id: string) => {
    await deleteComment({
      id: id,
    });

    reset();
  };

  const onCommentEdit = async (id: string, comment: string) => {
    await editComment({
      id: id,
      comment: comment,
    });

    reset();
  };

  const { mutateAsync } = api.likes.create.useMutation({
    onSuccess: async () => {
      await utils.events.findUnique.invalidate({
        id: project.eventId,
      });
      await utils.likes.findUnique.invalidate({
        projectId: project.id,
      });
    },
  });

  const { data: likeExists } = api.likes.findUnique.useQuery(
    {
      projectId: project?.id,
    },
    {
      enabled: !!user?.id,
    }
  );

  const { mutateAsync: joinProject, isLoading: joinProjectIsLoading } =
    api.projects.joinProject.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });

  const { mutateAsync: leaveProject, isLoading: leaveProjectIsLoading } =
    api.projects.leaveProject.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });

  const { mutateAsync: deleteProject, isLoading: deleteProjectIsLoading } =
    api.projects.deleteProject.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const { mutateAsync: editProject, isLoading: editProjectIsLoading } =
    api.projects.editProject.useMutation({
      onSuccess: async () => {
        await Promise.all([
          utils.events.findUnique.invalidate({
            id: project.eventId,
          }),
          utils.projects.findUnique.invalidate({
            id: project.eventId,
          }),
        ]);
      },
    });

  const { mutateAsync: deleteAllProjectComments } =
    api.projects.deleteAllProjectComments.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });

  const handleAttendEvent = async () => {
    console.log("userID: ", user?.role);
    await attendEvent({
      eventId: project.eventId || "",
    });
  };

  const { mutateAsync: attendEvent, isLoading: joinEventIsLoading } =
    api.events.attendEvent.useMutation({
      onSuccess: async () => {
        await utils.events.findUnique.invalidate({
          id: project.eventId,
        });
      },
    });

  const handleJoinProject = async () => {
    await joinProject({
      projectId: project.id,
    });

    // add user to the event if not already not attending
    if (!isUserAttendingEvent) {
      await attendEvent({
        eventId: project.eventId,
      });
    }
  };

  const handleLeaveProject = async () => {
    await leaveProject({
      projectId: project.id,
    });
  };

  const handleDeleteProject = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (confirmed) {
      try {
        await deleteProject({
          projectId: project.id,
        });
      } catch (error) {
        console.error("Error deleting prject and comments: ", error);
      }
    }
  };

  const handleEditProject = async (
    name: string,
    description: string,
    techs: string[]
  ) => {
    await editProject({
      projectId: project.id,
      name,
      description,
      techs,
    });
    setIsEditModalOpen(false);
  };

  const handleUpvote = async () => {
    await mutateAsync({
      projectId: project.id,
    });
  };

  const handleCancelEdit = async () => {
    await editProject({
      projectId: project.id,
      name: project.name,
      description: project.description,
      techs: project.techs.map((t) => t.masterTechId),
    });
    setIsEditModalOpen(false);
  };

  return (
    <>
      <EditProjectModal
        isOpen={isEditModalOpen}
        setIsOpen={setIsEditModalOpen}
        project={project}
        onEdit={handleEditProject}
        onCancel={handleCancelEdit}
      />
      <div
        key={project.id}
        className="flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-1 flex-col justify-between bg-white p-6">
          <div className="flex-1">
            <div className="block">
              <h3 className="break-words text-xl font-bold leading-7 tracking-tight text-slate-900">
                {project.name}
              </h3>
              <div className="py-2">
                <TechTagRow techs={project.techs} />
              </div>
              {user && (
                <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <PillButton
                    label={
                      joinProjectIsLoading || leaveProjectIsLoading
                        ? "Loading..."
                        : project.isMember
                        ? "Leave Project"
                        : "Join Project"
                    }
                    isMember={project?.isMember}
                    isUserPartOfAnyProject={project.isUserPartOfAnyProject}
                    isLoading={joinProjectIsLoading || leaveProjectIsLoading}
                    handleClick={
                      joinProjectIsLoading || leaveProjectIsLoading
                        ? () => void null
                        : project?.isMember
                        ? handleLeaveProject
                        : handleJoinProject
                    }
                  />
                  {(user.id === project.author.id ||
                    user.role === "MOD" ||
                    user.role === "ADMIN") && (
                    <div className="flex space-x-4">
                      <PillButton
                        label={editProjectIsLoading ? "Loading..." : "Edit"}
                        isMember={project?.isMember}
                        isUserPartOfAnyProject={false}
                        isLoading={editProjectIsLoading}
                        handleClick={() => setIsEditModalOpen(true)}
                      />
                      <PillButton
                        label={deleteProjectIsLoading ? "Loading..." : "Delete"}
                        isMember={project?.isMember}
                        isUserPartOfAnyProject={false}
                        isLoading={deleteProjectIsLoading}
                        handleClick={handleDeleteProject}
                      />
                    </div>
                  )}
                </div>
              )}
              {project.members && project.members?.length > 0 && (
                <div className="flex flex-row flex-wrap items-center gap-2 text-sm font-light">
                  <span className="font-bold">Members:</span>
                  <MemberTagRow members={project?.members} />
                </div>
              )}
              <div
                className="prose prose-sm mt-5 max-w-none break-words text-base leading-7 text-slate-600 prose-headings:leading-snug prose-headings:text-slate-900 prose-a:break-words prose-a:text-indigo-700 prose-pre:overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: project.description }}
              />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div className="flex flex-row items-center gap-10">
              <div>
                <span className="text-sm font-medium text-gray-900">
                  {project.author.name}
                </span>
                <div className="flex space-x-1 text-sm text-gray-500">
                  <div>{formatDateForDisplayLong(project.createdAt)}</div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <motion.div
                whileHover={{
                  scale: 1.1,
                }}
                whileTap={{ scale: 0.97 }}
              >
                {user ? (
                  likeExists ? (
                    <HandThumbUpIconSolid
                      onClick={handleUpvote}
                      className="block h-6 w-6 cursor-pointer text-gray-700"
                    />
                  ) : (
                    <HandThumbUpIcon
                      onClick={handleUpvote}
                      className="block h-6 w-6 cursor-pointer text-gray-700"
                    />
                  )
                ) : null}
              </motion.div>
              <div>{project._count?.likes ?? 0} Likes</div>
            </div>
          </div>
          {user && (
            <div className="pt-4">
              <CommentTextArea
                isLoading={isLoading}
                handleSubmit={handleSubmit}
                register={register}
                onSubmit={onCommentSubmit}
                rows={2}
              />
            </div>
          )}
          {project.comments?.map((comment) => (
            <CommentBubble
              isLoading={isLoading}
              onDelete={onCommentDelete}
              onEdit={onCommentEdit}
              key={comment.id}
              image={comment.user?.image}
              username={comment.user.name}
              userIsPoster={comment.user.id == user?.id || false}
              createdAt={comment.createdAt}
              comment={comment.comment}
              commentId={comment.id}
              userTitle={comment.user.title}
              userTechs={comment.user.techs}
            />
          ))}
        </div>
      </div>
    </>
  );
}
